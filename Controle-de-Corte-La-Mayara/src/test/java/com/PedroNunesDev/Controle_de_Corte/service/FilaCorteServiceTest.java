package com.PedroNunesDev.Controle_de_Corte.service;

import com.PedroNunesDev.Controle_de_Corte.dto.request.FilaCorteDtoRequest;
import com.PedroNunesDev.Controle_de_Corte.dto.response.AndamentoDoLote;
import com.PedroNunesDev.Controle_de_Corte.dto.response.FilaCorteDtoResponse;
import com.PedroNunesDev.Controle_de_Corte.enums.FilaCorteStatus;
import com.PedroNunesDev.Controle_de_Corte.exception.InvalidOperationException;
import com.PedroNunesDev.Controle_de_Corte.exception.ResourceNotFoundException;
import com.PedroNunesDev.Controle_de_Corte.model.Corte;
import com.PedroNunesDev.Controle_de_Corte.model.FilaCorte;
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
    private final FilaCorteService service = new FilaCorteService(repositorio, new ValidacaoDatas());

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
    void deveCadastrarComOAndamentoDoLote() {
        repositorio.andamentos.add(new AndamentoDoLote("506/2026", 3L, 2L));
        Long body = adicionar("Body", false);

        FilaCorteDtoResponse item = service.cadastrar(body, " 506/2026 ");

        assertEquals(FilaCorteStatus.CADASTRADO, item.status());
        assertEquals(LocalDate.now(), item.dataDeCadastro());
        assertEquals("506/2026", item.loteFormatado());
        assertEquals(3L, item.cortesDoLote());
        assertEquals(2L, item.cortesCortados());
        assertTrue(fila().isEmpty());
    }

    @Test
    void deveCadastrarSemLoteEInformarDepois() {
        repositorio.andamentos.add(new AndamentoDoLote("506/2026", 1L, 0L));
        Long body = adicionar("Body", false);

        assertNull(service.cadastrar(body, null).cortesDoLote());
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
    void deveVoltarParaOLugarDeAntes() {
        repositorio.andamentos.add(new AndamentoDoLote("506/2026", 1L, 0L));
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

        assertThrows(IllegalArgumentException.class, () -> service.buscarCadastrados(hoje, hoje.minusDays(1)));
    }

    private Long adicionar(String nome, boolean prioridade) {
        return service.adicionar(new FilaCorteDtoRequest(nome, 100, null, prioridade)).id();
    }

    private List<String> fila() {
        return service.buscarFila().stream().map(FilaCorteDtoResponse::nomeModelo).toList();
    }

    private static class RepositorioEmMemoria implements FilaCorteRepository {

        private final List<FilaCorte> itens = new ArrayList<>();
        private final List<AndamentoDoLote> andamentos = new ArrayList<>();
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
        public void delete(FilaCorte item) {
            itens.remove(item);
        }

        @Override
        public List<FilaCorte> buscarFila() {
            return itens.stream().filter(FilaCorte::estaNaFila).sorted(Comparator.comparing(FilaCorte::getPosicao)).toList();
        }

        @Override
        public List<FilaCorte> buscarCadastrados(LocalDate inicio, LocalDate fim) {
            return itens.stream().filter(item -> !item.estaNaFila()).toList();
        }

        @Override
        public List<AndamentoDoLote> buscarAndamento(Collection<String> lotes) {
            return andamentos.stream().filter(andamento -> lotes.contains(andamento.loteFormatado())).toList();
        }

        @Override
        public List<Corte> buscarUltimosCortes(Limit limite) {
            return List.of();
        }
    }
}
