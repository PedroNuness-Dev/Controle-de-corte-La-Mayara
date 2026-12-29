package com.PedroNunesDev.Controle_de_Corte.service;

import com.PedroNunesDev.Controle_de_Corte.dto.request.CorteDtoRequest;
import com.PedroNunesDev.Controle_de_Corte.dto.request.NovosCortesDtoRequest;
import com.PedroNunesDev.Controle_de_Corte.dto.response.CorteDtoResponse;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class CorteServiceTest {

    private final List<String> passos = new ArrayList<>();
    private final CorteService service = new CorteService(null, null, new LoteDeTeste(), null, null, null) {

        @Override
        public CorteDtoResponse criarCorte(CorteDtoRequest request) {
            passos.add(request.nomeModelo() + " " + request.quantidadeTotal());
            return null;
        }
    };

    @Test
    void deveIncrementarOLoteUmaVezAntesDosCortes() {
        service.criarCortes(cortes(true, " Body malha ", "Body ribana"));

        assertEquals(List.of("novo lote", "Body malha 100", "Body ribana 100"), passos);
    }

    @Test
    void deveManterOLoteAtual() {
        service.criarCortes(cortes(false, "Body malha"));

        assertEquals(List.of("Body malha 100"), passos);
    }

    private NovosCortesDtoRequest cortes(boolean novoLote, String... nomes) {
        return new NovosCortesDtoRequest(List.of(nomes), 100, LocalDate.now(), null, novoLote);
    }

    private class LoteDeTeste extends LoteService {

        private LoteDeTeste() {
            super(null);
        }

        @Override
        public void incrementarLote() {
            passos.add("novo lote");
        }
    }
}
