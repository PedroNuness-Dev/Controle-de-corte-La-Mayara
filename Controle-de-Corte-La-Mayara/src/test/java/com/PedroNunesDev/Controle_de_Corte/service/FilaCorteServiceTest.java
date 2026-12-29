package com.PedroNunesDev.Controle_de_Corte.service;

import com.PedroNunesDev.Controle_de_Corte.dto.request.CorteDtoRequest;
import com.PedroNunesDev.Controle_de_Corte.dto.request.FilaCorteDtoRequest;
import com.PedroNunesDev.Controle_de_Corte.dto.request.NovosCortesDtoRequest;
import com.PedroNunesDev.Controle_de_Corte.dto.response.CorteDtoResponse;
import com.PedroNunesDev.Controle_de_Corte.dto.response.FilaCorteDtoResponse;
import com.PedroNunesDev.Controle_de_Corte.dto.response.LoteDtoResponse;
import com.PedroNunesDev.Controle_de_Corte.enums.CorteStatus;
import com.PedroNunesDev.Controle_de_Corte.enums.FilaCorteStatus;
import com.PedroNunesDev.Controle_de_Corte.exception.InvalidOperationException;
import com.PedroNunesDev.Controle_de_Corte.exception.ResourceNotFoundException;
import com.PedroNunesDev.Controle_de_Corte.model.Corte;
import com.PedroNunesDev.Controle_de_Corte.model.FilaCorte;
import com.PedroNunesDev.Controle_de_Corte.model.Lote;
import com.PedroNunesDev.Controle_de_Corte.repository.FilaCorteRepository;
import com.PedroNunesDev.Controle_de_Corte.utils.ValidacaoDatas;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.Limit;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

class FilaCorteServiceTest {

    private final RepositorioEmMemoria repositorio = new RepositorioEmMemoria();
    private final FilaCorteService service = new FilaCorteService(
            repositorio, new ValidacaoDatas(), new CortesEmMemoria(), new LoteEmMemoria()
    );
    private int numeroDoLote = 505;

    @Test
    void deveAdicionarNoFimDaFila() {
        adicionar("Body", false);
        adicionar("Vestido", false);

        assertEquals(List.of("Body", "Vestido"), fila());
    }

    @Test
    void deveAdicionarPrioridadeNoTopo() {
        adicionar("Body", false);
        adicionar("Vestido", true);

        assertEquals(List.of("Vestido", "Body"), fila());
    }

    @Test
    void deveLimparEspacosEObservacaoVazia() {
        FilaCorteDtoResponse item = service.adicionar(new FilaCorteDtoRequest("  Body  ", 100, "  ", false));

        assertEquals("Body", item.nomeModelo());
        assertNull(item.observacao());
    }

    @Test
    void deveSubirParaOTopoAoVirarPrioridadeEFicarOndeEstaAoDeixarDeSer() {
        adicionar("Body", false);
        adicionar("Vestido", false);
        Long pijama = adicionar("Pijama", false);

        service.mudarPrioridade(pijama, true);
        assertEquals(List.of("Pijama", "Body", "Vestido"), fila());

        service.mudarPrioridade(pijama, false);
        assertEquals(List.of("Pijama", "Body", "Vestido"), fila());
    }

    @Test
    void naoDeveMudarDeLugarAoEditarQuemJaEraPrioridade() {
        Long body = adicionar("Body", true);
        adicionar("Vestido", true);

        service.atualizar(body, new FilaCorteDtoRequest("Body Safari", 150, null, true));

        assertEquals(List.of("Vestido", "Body Safari"), fila());
    }

    @Test
    void deveSalvarANovaOrdem() {
        Long body = adicionar("Body", false);
        Long vestido = adicionar("Vestido", false);
        Long pijama = adicionar("Pijama", false);

        service.ordenar(List.of(pijama, body, vestido));

        assertEquals(List.of("Pijama", "Body", "Vestido"), fila());
    }

    @Test
    void deveManterModeloAdicionadoPorOutraPessoaDuranteAOrdenacao() {
        Long body = adicionar("Body", false);
        Long vestido = adicionar("Vestido", false);
        adicionar("Pijama", false);
        adicionar("Urgente", true);

        service.ordenar(List.of(vestido, body));

        assertEquals(List.of("Urgente", "Vestido", "Pijama", "Body"), fila());
    }

    @Test
    void deveIgnorarNaOrdenacaoQuemJaSaiuDaFila() {
        Long body = adicionar("Body", false);
        Long vestido = adicionar("Vestido", false);
        service.cadastrar(body, null);

        service.ordenar(List.of(body, vestido, 999L));

        assertEquals(List.of("Vestido"), fila());
    }

    @Test
    void deveCadastrarComOsCortesDoLote() {
        repositorio.cortes.add(corte("Body malha", "506/2026"));
        Long body = adicionar("Body", false);

        FilaCorteDtoResponse item = service.cadastrar(body, " 506/2026 ");

        assertEquals(FilaCorteStatus.CADASTRADO, item.status());
        assertEquals(LocalDate.now(), item.dataDeCadastro());
        assertEquals("506/2026", item.loteFormatado());
        assertEquals("Body malha", item.cortes().getFirst().nomeModelo());
        assertNull(item.dataDeConclusao());
        assertTrue(fila().isEmpty());
    }

    @Test
    void deveCadastrarSemLoteEInformarDepois() {
        repositorio.cortes.add(corte("Body malha", "506/2026"));
        Long body = adicionar("Body", false);

        assertTrue(service.cadastrar(body, null).cortes().isEmpty());
        assertEquals("506/2026", service.informarLote(body, "506/2026").loteFormatado());
    }

    @Test
    void deveRecusarLoteSemCortes() {
        Long body = adicionar("Body", false);

        assertThrows(InvalidOperationException.class, () -> service.cadastrar(body, "999/2026"));
        assertEquals(List.of("Body"), fila());
    }

    @Test
    void deveRecusarCadastrarDuasVezes() {
        Long body = adicionar("Body", false);
        service.cadastrar(body, null);

        assertThrows(InvalidOperationException.class, () -> service.cadastrar(body, null));
    }

    @Test
    void deveCadastrarTodosOsCortesEmUmNovoLote() {
        repositorio.cortes.add(corte("Vestido", "505/2026"));
        Long body = adicionar("Body", false);

        FilaCorteDtoResponse item = service.cadastrarCortes(body, cortes(true, " Body malha ", "Body ribana"));

        assertEquals("506/2026", item.loteFormatado());
        assertEquals(FilaCorteStatus.CADASTRADO, item.status());
        assertEquals(List.of("Body malha", "Body ribana"), cortesDoLote("506/2026"));
        assertTrue(fila().isEmpty());
    }

    @Test
    void deveCadastrarNoLoteAtual() {
        repositorio.cortes.add(corte("Vestido", "505/2026"));
        Long body = adicionar("Body", false);

        service.cadastrarCortes(body, cortes(false, "Body malha"));

        assertEquals(List.of("Vestido", "Body malha"), cortesDoLote("505/2026"));
    }

    @Test
    void deveInformarQualSeraONovoLote() {
        assertEquals("505/2026", service.buscarNovoLote().numero_lote());

        repositorio.cortes.add(corte("Vestido", "505/2026"));
        assertEquals("506/2026", service.buscarNovoLote().numero_lote());
    }

    @Test
    void naoDevePularLoteQueAindaNaoTemCortes() {
        Long body = adicionar("Body", false);

        assertEquals("505/2026", service.cadastrarCortes(body, cortes(true, "Body malha")).loteFormatado());
    }

    @Test
    void naoDeveCadastrarOsCortesDuasVezes() {
        Long body = adicionar("Body", false);
        service.cadastrarCortes(body, cortes(true, "Body malha"));

        assertThrows(InvalidOperationException.class, () -> service.cadastrarCortes(body, cortes(true, "Body malha")));
        assertEquals(1, repositorio.cortes.size());
    }

    @Test
    void deveConcluirNaDataDoUltimoCorte() {
        LocalDate hoje = LocalDate.now();
        repositorio.cortes.add(cortado("506/2026", hoje));
        repositorio.cortes.add(cortado("506/2026", hoje.minusDays(3)));
        Long body = adicionar("Body", false);

        assertEquals(hoje, service.cadastrar(body, "506/2026").dataDeConclusao());
    }

    @Test
    void deveMostrarPrimeiroOsConcluidosMaisRecentes() {
        LocalDate hoje = LocalDate.now();
        repositorio.cortes.add(cortado("506/2026", hoje));
        repositorio.cortes.add(cortado("507/2026", hoje.minusDays(3)));
        service.cadastrar(adicionar("Recente", false), "506/2026");
        service.cadastrar(adicionar("Antigo", false), "507/2026");

        List<String> concluidos = service.buscarConcluidos(hoje.minusDays(7), hoje).stream()
                .map(FilaCorteDtoResponse::nomeModelo)
                .toList();

        assertEquals(List.of("Recente", "Antigo"), concluidos);
    }

    @Test
    void deveVoltarParaOLugarDeAntes() {
        repositorio.cortes.add(corte("Body malha", "506/2026"));
        adicionar("Body", false);
        Long vestido = adicionar("Vestido", false);
        adicionar("Pijama", false);
        service.cadastrar(vestido, "506/2026");

        FilaCorteDtoResponse item = service.voltarParaFila(vestido);

        assertEquals(List.of("Body", "Vestido", "Pijama"), fila());
        assertNull(item.loteFormatado());
        assertNull(item.dataDeCadastro());
    }

    @Test
    void deveAvisarQuandoOModeloFoiExcluido() {
        Long body = adicionar("Body", false);
        service.excluir(body);

        assertThrows(ResourceNotFoundException.class, () -> service.mudarPrioridade(body, true));
    }

    @Test
    void deveRecusarPeriodoInvertido() {
        LocalDate hoje = LocalDate.now();

        assertThrows(IllegalArgumentException.class, () -> service.buscarConcluidos(hoje, hoje.minusDays(1)));
    }

    private Long adicionar(String nome, boolean prioridade) {
        return service.adicionar(new FilaCorteDtoRequest(nome, 100, null, prioridade)).id();
    }

    private List<String> fila() {
        return service.buscarFila().stream().map(FilaCorteDtoResponse::nomeModelo).toList();
    }

    private NovosCortesDtoRequest cortes(boolean novoLote, String... nomes) {
        return new NovosCortesDtoRequest(List.of(nomes), 100, LocalDate.now(), null, novoLote);
    }

    private List<String> cortesDoLote(String lote) {
        return repositorio.cortes.stream()
                .filter(corte -> corte.getLoteFormatado().equals(lote))
                .map(Corte::getNomeModelo)
                .toList();
    }

    private static Corte corte(String nomeModelo, String loteFormatado) {
        Corte corte = new Corte();
        corte.setNomeModelo(nomeModelo);
        corte.setLoteFormatado(loteFormatado);
        return corte;
    }

    private static Corte cortado(String loteFormatado, LocalDate dataDeCorte) {
        Corte corte = corte("Corte", loteFormatado);
        corte.setCorteStatus(CorteStatus.CORTADO);
        corte.setDataDeCorte(dataDeCorte);
        return corte;
    }

    private class CortesEmMemoria extends CorteService {

        private CortesEmMemoria() {
            super(null, null, null, null, null, null);
        }

        @Override
        public CorteDtoResponse criarCorte(CorteDtoRequest request) {
            repositorio.cortes.add(corte(request.nomeModelo(), numeroDoLote + "/2026"));
            return null;
        }
    }

    private class LoteEmMemoria extends LoteService {

        private LoteEmMemoria() {
            super(null);
        }

        @Override
        public LoteDtoResponse buscarLote() {
            return new LoteDtoResponse(1L, numeroDoLote + "/2026", 2026);
        }

        @Override
        public Lote buscarLoteModel() {
            return new Lote(1L, numeroDoLote, 2026);
        }

        @Override
        public void incrementarLote() {
            numeroDoLote++;
        }
    }

    private static class RepositorioEmMemoria implements FilaCorteRepository {

        private final List<FilaCorte> itens = new ArrayList<>();
        private final List<Corte> cortes = new ArrayList<>();
        private long ultimoId;

        @Override
        public FilaCorte save(FilaCorte item) {
            if (item.getId() == null) {
                item.setId(++ultimoId);
                itens.add(item);
            }
            return item;
        }

        @Override
        public Optional<FilaCorte> findById(Long id) {
            return itens.stream().filter(item -> item.getId().equals(id)).findFirst();
        }

        @Override
        public Optional<FilaCorte> buscarParaCadastrar(Long id) {
            return findById(id);
        }

        @Override
        public boolean loteTemCortes(String lote) {
            return cortes.stream().anyMatch(corte -> corte.getLoteFormatado().equals(lote));
        }

        @Override
        public void delete(FilaCorte item) {
            itens.remove(item);
        }

        @Override
        public List<FilaCorte> buscarFila() {
            return itens.stream().filter(FilaCorte::estaNaFila).sorted(Comparator.comparing(FilaCorte::getPosicao)).toList();
        }

        @Override
        public List<FilaCorte> buscarEmCorte() {
            return itens.stream().filter(item -> !item.estaNaFila()).toList();
        }

        @Override
        public List<FilaCorte> buscarConcluidos(LocalDate inicio, LocalDate fim) {
            return itens.stream().filter(item -> !item.estaNaFila()).toList();
        }

        @Override
        public List<Corte> buscarCortes(Collection<String> lotes) {
            return cortes.stream().filter(corte -> lotes.contains(corte.getLoteFormatado())).toList();
        }

        @Override
        public List<Corte> buscarUltimosCortes(Limit limite) {
            return List.of();
        }
    }
}
