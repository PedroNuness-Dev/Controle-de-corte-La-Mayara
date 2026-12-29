package com.PedroNunesDev.Controle_de_Corte.service;

import com.PedroNunesDev.Controle_de_Corte.dto.relatorio.*;
import com.PedroNunesDev.Controle_de_Corte.enums.CorteStatus;
import com.PedroNunesDev.Controle_de_Corte.exception.ResourceNotFoundException;
import com.PedroNunesDev.Controle_de_Corte.model.Cortador;
import com.PedroNunesDev.Controle_de_Corte.model.Enfestador;
import com.PedroNunesDev.Controle_de_Corte.repository.RelatorioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.List;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
@RequiredArgsConstructor
public class RelatorioProducaoService {

    private final RelatorioRepository relatorioRepository;

    @Transactional(readOnly = true)
    public ResumoRelatorio montarResumo(Periodo periodo, LocalDate hoje) {

        List<CorteDoRelatorio> cortes = relatorioRepository.buscarCortesRegistrados(periodo.inicio(), periodo.fim());
        List<CorteDoRelatorio> validos = semCancelados(cortes);
        List<LoteDoRelatorio> lotes = buscarLotes(periodo);
        List<LoteDoRelatorio> concluidos = lotes.stream().filter(LoteDoRelatorio::concluido).toList();

        return new ResumoRelatorio(
                periodo,
                cortes.size(),
                CorteDoRelatorio.somarPecas(cortes),
                resumirSituacoes(cortes),
                resumirEquipe(validos, CorteDoRelatorio::idCortador, CorteDoRelatorio::cortador),
                resumirEquipe(validos, CorteDoRelatorio::idEnfestador, CorteDoRelatorio::enfestador),
                concluidos,
                lotes.stream().filter(lote -> !lote.concluido()).toList(),
                compararComAnterior(periodo, somarProducao(concluidos), hoje)
        );
    }

    @Transactional(readOnly = true)
    public EvolucaoRelatorio montarEvolucao(Periodo periodo) {

        List<CorteDoRelatorio> cortes = relatorioRepository.buscarCortesRegistrados(periodo.inicio(), periodo.fim());
        List<CorteDoRelatorio> validos = semCancelados(cortes);
        List<LoteDoRelatorio> lotes = buscarLotes(periodo);
        Agrupamento agrupamento = Agrupamento.para(periodo);

        List<PontoDaEvolucao> pontos = agrupamento.dividir(periodo).stream()
                .map(intervalo -> {
                    List<LoteDoRelatorio> novos = lotes.stream()
                            .filter(lote -> intervalo.contem(lote.registro()))
                            .toList();

                    return new PontoDaEvolucao(
                            agrupamento.rotulo(intervalo),
                            agrupamento.rotuloCurto(intervalo),
                            registradosEm(intervalo, validos).size(),
                            (long) novos.size(),
                            somarProducao(novos)
                    );
                })
                .toList();

        return new EvolucaoRelatorio(periodo, agrupamento, pontos, validos.size(), lotes.size(),
                somarProducao(lotes), cortes.size() - validos.size());
    }

    @Transactional(readOnly = true)
    public List<PessoaRelatorio> montarPorPessoa(Periodo periodo, Collection<Long> idsCortadores, Collection<Long> idsEnfestadores) {

        if (idsCortadores.isEmpty() && idsEnfestadores.isEmpty()) {
            throw new IllegalArgumentException("Selecione ao menos uma pessoa para o relatório");
        }

        List<Cortador> cortadores = idsCortadores.isEmpty() ? List.of() : relatorioRepository.buscarCortadores(idsCortadores);
        List<Enfestador> enfestadores = idsEnfestadores.isEmpty() ? List.of() : relatorioRepository.buscarEnfestadores(idsEnfestadores);

        if (cortadores.size() + enfestadores.size() < Stream.of(idsCortadores, idsEnfestadores).mapToLong(ids -> ids.stream().distinct().count()).sum()) {
            throw new ResourceNotFoundException("Uma das pessoas selecionadas não foi encontrada");
        }

        List<CorteDoRelatorio> cortes = semCancelados(
                relatorioRepository.buscarCortesRegistrados(periodo.inicio(), periodo.fim()));

        List<PessoaRelatorio> pessoas = new ArrayList<>();
        cortadores.forEach(cortador -> pessoas.add(
                resumirPessoa(periodo, cortador.getId(), cortador.getNome(), "Cortador", cortes, CorteDoRelatorio::idCortador)));
        enfestadores.forEach(enfestador -> pessoas.add(
                resumirPessoa(periodo, enfestador.getId(), enfestador.getNome(), "Enfestador", cortes, CorteDoRelatorio::idEnfestador)));
        return pessoas;
    }

    private PessoaRelatorio resumirPessoa(Periodo periodo, Long id, String nome, String funcao,
                                          List<CorteDoRelatorio> cortes, Function<CorteDoRelatorio, Long> responsavel) {

        List<CorteDoRelatorio> daFuncao = cortes.stream().filter(corte -> responsavel.apply(corte) != null).toList();
        List<CorteDoRelatorio> daPessoa = daFuncao.stream().filter(corte -> id.equals(responsavel.apply(corte))).toList();
        Agrupamento agrupamento = Agrupamento.para(periodo);

        List<PontoDaEvolucao> pontos = agrupamento.dividir(periodo).stream()
                .map(intervalo -> {
                    List<CorteDoRelatorio> doIntervalo = registradosEm(intervalo, daPessoa);

                    return new PontoDaEvolucao(
                            agrupamento.rotulo(intervalo),
                            agrupamento.rotuloCurto(intervalo),
                            doIntervalo.size(),
                            null,
                            CorteDoRelatorio.somarPecas(doIntervalo)
                    );
                })
                .toList();

        long pecas = CorteDoRelatorio.somarPecas(daPessoa);

        return new PessoaRelatorio(
                nome,
                funcao,
                daPessoa.size(),
                pecas,
                percentual(daPessoa.size(), daFuncao.size()),
                percentual(pecas, CorteDoRelatorio.somarPecas(daFuncao)),
                daPessoa.stream().map(CorteDoRelatorio::lote).distinct().count(),
                agrupamento,
                pontos
        );
    }

    private List<LoteDoRelatorio> buscarLotes(Periodo periodo) {
        return LoteDoRelatorio.agrupar(relatorioRepository.buscarCortesDosLotes(periodo.inicio(), periodo.fim()))
                .stream()
                .filter(lote -> periodo.contem(lote.registro()))
                .toList();
    }

    private List<SituacaoDosCortes> resumirSituacoes(List<CorteDoRelatorio> cortes) {
        long totalDePecas = CorteDoRelatorio.somarPecas(cortes);

        return Stream.of(CorteStatus.values())
                .map(status -> {
                    List<CorteDoRelatorio> doStatus = cortes.stream().filter(corte -> corte.status() == status).toList();
                    long pecas = CorteDoRelatorio.somarPecas(doStatus);

                    return new SituacaoDosCortes(status, doStatus.size(), percentual(doStatus.size(), cortes.size()),
                            pecas, percentual(pecas, totalDePecas));
                })
                .toList();
    }

    private List<Participacao> resumirEquipe(List<CorteDoRelatorio> cortes, Function<CorteDoRelatorio, Long> id,
                                             Function<CorteDoRelatorio, String> nome) {

        List<CorteDoRelatorio> comResponsavel = cortes.stream().filter(corte -> id.apply(corte) != null).toList();
        long total = CorteDoRelatorio.somarPecas(comResponsavel);

        return comResponsavel.stream()
                .collect(Collectors.groupingBy(id))
                .values().stream()
                .map(daPessoa -> {
                    long pecas = CorteDoRelatorio.somarPecas(daPessoa);
                    return new Participacao(nome.apply(daPessoa.getFirst()), daPessoa.size(), pecas, percentual(pecas, total));
                })
                .sorted(Comparator.comparingLong(Participacao::pecas).reversed().thenComparing(Participacao::nome))
                .toList();
    }

    /**
     * Os lotes recentes ainda estão terminando. Para a comparação ser justa, o período anterior
     * é medido com o mesmo tempo de folga depois do fim.
     */
    private String compararComAnterior(Periodo periodo, long producao, LocalDate hoje) {

        if (periodo.fim().isAfter(hoje)) return null;

        Periodo anterior = periodo.anterior();
        LocalDate limite = anterior.fim().plusDays(ChronoUnit.DAYS.between(periodo.fim(), hoje));
        long producaoAnterior = somarProducao(
                buscarLotes(anterior).stream().filter(lote -> lote.concluidoAte(limite)).toList());

        if (producaoAnterior == 0) return null;

        long variacao = Math.round((producao - producaoAnterior) * 100.0 / producaoAnterior);

        if (variacao == 0) return "Mesma produção que " + periodo.descricaoDoAnterior();
        return Math.abs(variacao) + "% a " + (variacao > 0 ? "mais" : "menos") + " que " + periodo.descricaoDoAnterior();
    }

    private static List<CorteDoRelatorio> semCancelados(List<CorteDoRelatorio> cortes) {
        return cortes.stream().filter(corte -> !corte.cancelado()).toList();
    }

    private static List<CorteDoRelatorio> registradosEm(Periodo intervalo, List<CorteDoRelatorio> cortes) {
        return cortes.stream().filter(corte -> intervalo.contem(corte.registro())).toList();
    }

    private static long somarProducao(List<LoteDoRelatorio> lotes) {
        return lotes.stream().mapToLong(LoteDoRelatorio::pecas).sum();
    }

    private static long percentual(long parte, long total) {
        return total == 0 ? 0 : Math.round(parte * 100.0 / total);
    }
}
