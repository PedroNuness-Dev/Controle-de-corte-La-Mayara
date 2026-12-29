package com.PedroNunesDev.Controle_de_Corte.service;

import com.PedroNunesDev.Controle_de_Corte.dto.relatorio.*;
import com.PedroNunesDev.Controle_de_Corte.enums.CorteStatus;
import com.PedroNunesDev.Controle_de_Corte.model.Cortador;
import com.PedroNunesDev.Controle_de_Corte.model.Enfestador;
import com.PedroNunesDev.Controle_de_Corte.repository.RelatorioRepository;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.Collection;
import java.util.List;
import java.util.stream.Collectors;

import static com.PedroNunesDev.Controle_de_Corte.enums.CorteStatus.*;
import static org.junit.jupiter.api.Assertions.*;

class RelatorioProducaoServiceTest {

    private static final Periodo OUTUBRO = new Periodo(LocalDate.parse("2026-10-01"), LocalDate.parse("2026-10-31"));
    private static final LocalDate HOJE = LocalDate.parse("2026-11-15");

    @Test
    void deveContarOLoteUmaVezComAMenorQuantidade() {
        ResumoRelatorio resumo = servico(
                corte("70/2026", 500, CORTADO, "2026-10-02", "2026-10-05"),
                corte("70/2026", 480, CORTADO, "2026-10-02", "2026-10-06")
        ).montarResumo(OUTUBRO, HOJE);

        assertEquals(480, resumo.pecasProduzidas());
        assertEquals(1, resumo.concluidos().size());
        assertEquals(2, resumo.cortes());
    }

    @Test
    void deveSomarCadaCorteFeitoSemUnificarPorLote() {
        ResumoRelatorio resumo = servico(
                corte("70/2026", 500, CORTADO, "2026-10-02", "2026-10-05"),
                corte("70/2026", 480, CORTADO, "2026-10-02", "2026-10-06"),
                corte("71/2026", 300, ENFESTADO, "2026-10-03", null),
                corte("72/2026", 200, CANCELADO, "2026-10-03", null)
        ).montarResumo(OUTUBRO, HOJE);

        assertEquals(980, resumo.cortados().pecas());
        assertEquals(2, resumo.cortados().cortes());
        assertEquals(480, resumo.pecasProduzidas());
    }

    @Test
    void naoDeveContarLoteComCortePorTerminar() {
        ResumoRelatorio resumo = servico(
                corte("70/2026", 500, CORTADO, "2026-10-02", "2026-10-05"),
                corte("70/2026", 500, ENFESTADO, "2026-10-02", null)
        ).montarResumo(OUTUBRO, HOJE);

        assertEquals(0, resumo.pecasProduzidas());
        assertEquals(1, resumo.incompletos().size());
        assertEquals(1, resumo.cortesFaltantes());
    }

    @Test
    void deveConsiderarCorteDoLoteRegistradoForaDoPeriodo() {
        ResumoRelatorio resumo = servico(
                corte("70/2026", 500, CORTADO, "2026-10-30", "2026-10-31"),
                corte("70/2026", 500, PENDENTE, "2026-11-02", null)
        ).montarResumo(OUTUBRO, HOJE);

        assertEquals(1, resumo.cortes());
        assertEquals(0, resumo.pecasProduzidas());
        assertEquals(2, resumo.incompletos().getFirst().cortes().size());
    }

    @Test
    void deveDeixarOLoteNoMesDoPrimeiroRegistro() {
        ResumoRelatorio resumo = servico(
                corte("60/2026", 300, CORTADO, "2026-09-30", "2026-10-01"),
                corte("60/2026", 300, CORTADO, "2026-10-05", "2026-10-06")
        ).montarResumo(OUTUBRO, HOJE);

        assertEquals(1, resumo.cortes());
        assertTrue(resumo.concluidos().isEmpty());
        assertTrue(resumo.incompletos().isEmpty());
    }

    @Test
    void naoDeveDeixarCorteCanceladoPrenderOLoteNemEntrarNaEquipe() {
        ResumoRelatorio resumo = servico(
                corte("70/2026", 500, CORTADO, "2026-10-02", "2026-10-05"),
                corte("70/2026", 500, CANCELADO, "2026-10-02", null)
        ).montarResumo(OUTUBRO, HOJE);

        assertEquals(500, resumo.pecasProduzidas());
        assertEquals(1, resumo.enfestadores().getFirst().cortes());
    }

    @Test
    void deveMedirOPeriodoAnteriorComAMesmaFolga() {
        ResumoRelatorio resumo = servico(
                corte("50/2026", 400, CORTADO, "2026-09-10", "2026-09-20"),
                corte("51/2026", 900, CORTADO, "2026-09-28", "2026-10-30"), // terminou depois da folga de 15 dias
                corte("70/2026", 500, CORTADO, "2026-10-02", "2026-10-05")
        ).montarResumo(OUTUBRO, HOJE);

        assertEquals("25% a mais que em setembro", resumo.comparacao());
    }

    @Test
    void naoDeveCompararPeriodoQueAindaNaoTerminou() {
        ResumoRelatorio resumo = servico(
                corte("50/2026", 400, CORTADO, "2026-09-10", "2026-09-20"),
                corte("70/2026", 500, CORTADO, "2026-10-02", "2026-10-05")
        ).montarResumo(OUTUBRO, LocalDate.parse("2026-10-10"));

        assertNull(resumo.comparacao());
    }

    @Test
    void deveUnificarRegistrosPorLoteNaEvolucao() {
        EvolucaoRelatorio evolucao = servico(
                corte("70/2026", 500, CORTADO, "2026-10-02", "2026-10-05"),
                corte("70/2026", 500, PENDENTE, "2026-10-03", null),
                corte("71/2026", 300, CANCELADO, "2026-10-03", null)
        ).montarEvolucao(OUTUBRO);

        assertEquals(2, evolucao.cortes());
        assertEquals(1, evolucao.lotes());
        assertEquals(500, evolucao.pecas());
        assertEquals(1, evolucao.cancelados());
        assertEquals(1, evolucao.pontos().get(1).lotes());
        assertEquals(0, evolucao.pontos().get(2).lotes());
    }

    @Test
    void deveMedirAParticipacaoDaPessoaNaFuncao() {
        PessoaRelatorio pessoa = servico(
                corte("70/2026", 300, CORTADO, "2026-10-02", "2026-10-05", 1L, 1L),
                corte("71/2026", 100, CORTADO, "2026-10-02", "2026-10-05", 1L, 2L)
        ).montarPorPessoa(OUTUBRO, List.of(1L), List.of()).getFirst();

        assertEquals("Cortador", pessoa.funcao());
        assertEquals(1, pessoa.cortes());
        assertEquals(50, pessoa.parteDosCortes());
        assertEquals(75, pessoa.parteDasPecas());
    }

    @Test
    void deveExigirAoMenosUmaPessoa() {
        assertThrows(IllegalArgumentException.class,
                () -> servico().montarPorPessoa(OUTUBRO, List.of(), List.of()));
    }

    private static CorteDoRelatorio corte(String lote, int quantidade, CorteStatus status, String registro, String cortadoEm) {
        return corte(lote, quantidade, status, registro, cortadoEm, 1L, status == CORTADO ? 1L : null);
    }

    private static CorteDoRelatorio corte(String lote, int quantidade, CorteStatus status, String registro, String cortadoEm,
                                          Long enfestador, Long cortador) {
        return new CorteDoRelatorio(1L, lote, "Modelo", quantidade, status, LocalDate.parse(registro),
                cortadoEm == null ? null : LocalDate.parse(cortadoEm),
                enfestador, "Enfestador " + enfestador, cortador, cortador == null ? null : "Cortador " + cortador);
    }

    private static RelatorioProducaoService servico(CorteDoRelatorio... cortes) {
        return new RelatorioProducaoService(new RepositorioEmMemoria(Arrays.asList(cortes)));
    }

    private record RepositorioEmMemoria(List<CorteDoRelatorio> cortes) implements RelatorioRepository {

        @Override
        public List<CorteDoRelatorio> buscarCortesRegistrados(LocalDate inicio, LocalDate fim) {
            Periodo periodo = new Periodo(inicio, fim);
            return cortes.stream().filter(corte -> periodo.contem(corte.registro())).toList();
        }

        @Override
        public List<CorteDoRelatorio> buscarCortesDosLotes(LocalDate inicio, LocalDate fim) {
            var lotes = buscarCortesRegistrados(inicio, fim).stream()
                    .filter(corte -> !corte.cancelado())
                    .map(CorteDoRelatorio::lote)
                    .collect(Collectors.toSet());
            return cortes.stream().filter(corte -> !corte.cancelado() && lotes.contains(corte.lote())).toList();
        }

        @Override
        public List<Cortador> buscarCortadores(Collection<Long> ids) {
            return ids.stream().map(id -> new Cortador(id, "Cortador " + id, true, null, List.of())).toList();
        }

        @Override
        public List<Enfestador> buscarEnfestadores(Collection<Long> ids) {
            return List.of();
        }
    }
}
