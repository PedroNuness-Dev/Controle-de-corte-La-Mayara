package com.PedroNunesDev.Controle_de_Corte.service;

import com.PedroNunesDev.Controle_de_Corte.dto.request.CorteDtoRequest;
import com.PedroNunesDev.Controle_de_Corte.dto.request.FilaCorteDtoRequest;
import com.PedroNunesDev.Controle_de_Corte.dto.request.NovosCortesDtoRequest;
import com.PedroNunesDev.Controle_de_Corte.dto.response.FilaCorteDtoResponse;
import com.PedroNunesDev.Controle_de_Corte.dto.response.LoteDtoResponse;
import com.PedroNunesDev.Controle_de_Corte.dto.response.LoteRecenteDtoResponse;
import com.PedroNunesDev.Controle_de_Corte.enums.FilaCorteStatus;
import com.PedroNunesDev.Controle_de_Corte.exception.InvalidOperationException;
import com.PedroNunesDev.Controle_de_Corte.exception.ResourceNotFoundException;
import com.PedroNunesDev.Controle_de_Corte.model.Corte;
import com.PedroNunesDev.Controle_de_Corte.model.FilaCorte;
import com.PedroNunesDev.Controle_de_Corte.model.Lote;
import com.PedroNunesDev.Controle_de_Corte.repository.FilaCorteRepository;
import com.PedroNunesDev.Controle_de_Corte.utils.ValidacaoDatas;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class FilaCorteService {

    private static final Limit CORTES_PARA_SUGERIR_LOTES = Limit.of(60);

    private final FilaCorteRepository filaCorteRepository;
    private final ValidacaoDatas validacaoDatas;
    private final CorteService corteService;
    private final LoteService loteService;

    @Transactional(readOnly = true)
    public List<FilaCorteDtoResponse> buscarFila() {

        return paraResposta(filaCorteRepository.buscarFila());
    }

    @Transactional(readOnly = true)
    public List<FilaCorteDtoResponse> buscarEmCorte() {

        return paraResposta(filaCorteRepository.buscarEmCorte());
    }

    @Transactional(readOnly = true)
    public List<FilaCorteDtoResponse> buscarConcluidos(LocalDate dataInicial, LocalDate dataFinal) {

        validacaoDatas.validarDatas(dataInicial, dataFinal);

        return paraResposta(filaCorteRepository.buscarConcluidos(dataInicial, dataFinal)).stream()
                .sorted(Comparator.comparing(FilaCorteDtoResponse::dataDeConclusao).thenComparing(FilaCorteDtoResponse::id).reversed())
                .toList();
    }

    @Transactional(readOnly = true)
    public List<LoteRecenteDtoResponse> buscarLotesRecentes() {

        Map<String, List<String>> cortesPorLote = filaCorteRepository.buscarUltimosCortes(CORTES_PARA_SUGERIR_LOTES)
                .stream()
                .collect(Collectors.groupingBy(
                        Corte::getLoteFormatado,
                        LinkedHashMap::new,
                        Collectors.mapping(Corte::getNomeModelo, Collectors.toList())
                ));

        return cortesPorLote.entrySet().stream()
                .map(lote -> new LoteRecenteDtoResponse(lote.getKey(), lote.getValue()))
                .toList();
    }

    @Transactional
    public LoteDtoResponse buscarNovoLote() {

        LoteDtoResponse atual = loteService.buscarLote();
        if (!filaCorteRepository.loteTemCortes(atual.numero_lote())) return atual;

        Lote lote = loteService.buscarLoteModel();

        return new LoteDtoResponse(lote.getId(), (lote.getNumero_lote() + 1) + "/" + lote.getAno(), lote.getAno());
    }

    @Transactional
    public FilaCorteDtoResponse adicionar(FilaCorteDtoRequest request) {

        FilaCorte item = new FilaCorte();
        item.setStatus(FilaCorteStatus.NA_FILA);
        item.setDataDeInsercao(LocalDate.now());
        item.setPrioridade(request.prioridade());
        preencher(item, request);

        List<FilaCorte> fila = new ArrayList<>(filaCorteRepository.buscarFila());
        fila.add(request.prioridade() ? 0 : fila.size(), item);
        numerar(fila);

        FilaCorte salvo = filaCorteRepository.save(item);
        log.info("Modelo [{}] adicionado à fila na posição [{}]", salvo.getNomeModelo(), salvo.getPosicao());

        return paraResposta(salvo);
    }

    @Transactional
    public FilaCorteDtoResponse atualizar(Long id, FilaCorteDtoRequest request) {

        FilaCorte item = buscarItem(id);
        preencher(item, request);
        aplicarPrioridade(item, request.prioridade());

        return paraResposta(item);
    }

    @Transactional
    public FilaCorteDtoResponse mudarPrioridade(Long id, boolean prioridade) {

        FilaCorte item = buscarItem(id);
        aplicarPrioridade(item, prioridade);

        return paraResposta(item);
    }

    @Transactional
    public List<FilaCorteDtoResponse> ordenar(List<Long> ids) {

        List<FilaCorte> fila = naOrdem(filaCorteRepository.buscarFila(), ids);
        numerar(fila);

        return paraResposta(fila);
    }

    @Transactional
    public FilaCorteDtoResponse cadastrar(Long id, String loteFormatado) {

        FilaCorte item = buscarParaCadastrar(id);

        item.cadastrar(validarLote(loteFormatado), LocalDate.now());
        log.info("Modelo [{}] marcado como cadastrado no lote [{}]", item.getNomeModelo(), item.getLoteFormatado());

        return paraResposta(item);
    }

    @CacheEvict(value = {"cortesPorMes", "cortesPorMesEStatus"}, allEntries = true)
    @Transactional
    public FilaCorteDtoResponse cadastrarCortes(Long id, NovosCortesDtoRequest request) {

        FilaCorte item = buscarParaCadastrar(id);
        String lote = prepararLote(request.novoLote());

        request.cortes().forEach(nome -> corteService.criarCorte(new CorteDtoRequest(
                request.dataDeRegistro(),
                nome.strip(),
                request.quantidade(),
                textoOuNulo(request.observacao())
        )));

        item.cadastrar(lote, LocalDate.now());
        log.info("Modelo [{}] cadastrado com [{}] cortes no lote [{}]", item.getNomeModelo(), request.cortes().size(), lote);

        return paraResposta(item);
    }

    @Transactional
    public FilaCorteDtoResponse informarLote(Long id, String loteFormatado) {

        FilaCorte item = buscarItem(id);
        if (item.estaNaFila()) {
            throw new InvalidOperationException("Marque o modelo como cadastrado antes de informar o lote");
        }

        item.setLoteFormatado(validarLote(loteFormatado));

        return paraResposta(item);
    }

    @Transactional
    public FilaCorteDtoResponse voltarParaFila(Long id) {

        FilaCorte item = buscarItem(id);
        if (item.estaNaFila()) return paraResposta(item);

        List<FilaCorte> fila = new ArrayList<>(filaCorteRepository.buscarFila());
        long antesDele = fila.stream().filter(outro -> outro.getPosicao() < item.getPosicao()).count();

        item.voltarParaFila();
        fila.add((int) antesDele, item);
        numerar(fila);

        return paraResposta(item);
    }

    @Transactional
    public void excluir(Long id) {

        FilaCorte item = buscarItem(id);
        filaCorteRepository.delete(item);
        log.info("Modelo [{}] excluído da fila", item.getNomeModelo());
    }

    private FilaCorte buscarItem(Long id) {

        return filaCorteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Este modelo não está mais na fila"));
    }

    private FilaCorte buscarParaCadastrar(Long id) {

        FilaCorte item = filaCorteRepository.buscarParaCadastrar(id)
                .orElseThrow(() -> new ResourceNotFoundException("Este modelo não está mais na fila"));

        if (!item.estaNaFila()) {
            throw new InvalidOperationException("Este modelo já foi marcado como cadastrado");
        }
        return item;
    }

    private String prepararLote(boolean novoLote) {

        String loteAtual = loteService.buscarLote().numero_lote();
        if (!novoLote || !filaCorteRepository.loteTemCortes(loteAtual)) return loteAtual;

        loteService.incrementarLote();

        return loteService.buscarLote().numero_lote();
    }

    private void preencher(FilaCorte item, FilaCorteDtoRequest request) {

        item.setNomeModelo(request.nomeModelo().strip());
        item.setQuantidade(request.quantidade());
        item.setObservacao(textoOuNulo(request.observacao()));
    }

    private void aplicarPrioridade(FilaCorte item, boolean prioridade) {

        boolean virouPrioridade = prioridade && !item.isPrioridade();
        item.setPrioridade(prioridade);

        if (virouPrioridade && item.estaNaFila()) {
            List<FilaCorte> fila = new ArrayList<>(filaCorteRepository.buscarFila());
            fila.remove(item);
            fila.addFirst(item);
            numerar(fila);
        }
    }

    private List<FilaCorte> naOrdem(List<FilaCorte> fila, List<Long> ids) {

        Map<Long, FilaCorte> porId = fila.stream().collect(Collectors.toMap(FilaCorte::getId, Function.identity()));
        Set<Long> pedidos = new LinkedHashSet<>(ids);
        List<FilaCorte> ordenada = pedidos.stream()
                .map(porId::get)
                .filter(Objects::nonNull)
                .collect(Collectors.toCollection(ArrayList::new));

        for (int i = 0; i < fila.size(); i++) {
            FilaCorte item = fila.get(i);
            if (pedidos.contains(item.getId())) continue;

            ordenada.add(i == 0 ? 0 : ordenada.indexOf(fila.get(i - 1)) + 1, item);
        }
        return ordenada;
    }

    private void numerar(List<FilaCorte> fila) {

        for (int i = 0; i < fila.size(); i++) {
            fila.get(i).setPosicao(i + 1);
        }
    }

    private String validarLote(String loteFormatado) {

        String lote = textoOuNulo(loteFormatado);
        if (lote != null && filaCorteRepository.buscarCortes(List.of(lote)).isEmpty()) {
            throw new InvalidOperationException("Nenhum corte encontrado no lote " + lote);
        }
        return lote;
    }

    private String textoOuNulo(String texto) {

        return texto == null || texto.isBlank() ? null : texto.strip();
    }

    private FilaCorteDtoResponse paraResposta(FilaCorte item) {

        return paraResposta(List.of(item)).getFirst();
    }

    private List<FilaCorteDtoResponse> paraResposta(List<FilaCorte> itens) {

        Set<String> lotes = itens.stream()
                .map(FilaCorte::getLoteFormatado)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        Map<String, List<Corte>> cortesPorLote = lotes.isEmpty() ? Collections.emptyMap() :
                filaCorteRepository.buscarCortes(lotes).stream()
                        .collect(Collectors.groupingBy(Corte::getLoteFormatado));

        return itens.stream()
                .map(item -> FilaCorteDtoResponse.de(item, cortesDoItem(item, cortesPorLote)))
                .toList();
    }

    private List<Corte> cortesDoItem(FilaCorte item, Map<String, List<Corte>> cortesPorLote) {

        return item.getLoteFormatado() == null ? List.of() : cortesPorLote.getOrDefault(item.getLoteFormatado(), List.of());
    }
}
