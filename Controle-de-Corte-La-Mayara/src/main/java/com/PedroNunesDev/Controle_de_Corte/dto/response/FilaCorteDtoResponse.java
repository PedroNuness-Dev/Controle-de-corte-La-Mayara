package com.PedroNunesDev.Controle_de_Corte.dto.response;

import com.PedroNunesDev.Controle_de_Corte.enums.FilaCorteStatus;
import com.PedroNunesDev.Controle_de_Corte.model.FilaCorte;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.time.LocalDate;

public record FilaCorteDtoResponse(
        Long id,
        String nomeModelo,
        Integer quantidade,
        String observacao,
        boolean prioridade,
        FilaCorteStatus status,
        @JsonFormat(pattern = "dd/MM/yyyy")
        LocalDate dataDeInsercao,
        @JsonFormat(pattern = "dd/MM/yyyy")
        LocalDate dataDeCadastro,
        String loteFormatado,
        Long cortesDoLote,
        Long cortesCortados
) {

    /** Sem lote informado, o andamento fica nulo. */
    public static FilaCorteDtoResponse de(FilaCorte item, AndamentoDoLote andamento) {
        return new FilaCorteDtoResponse(
                item.getId(), item.getNomeModelo(), item.getQuantidade(), item.getObservacao(), item.isPrioridade(),
                item.getStatus(), item.getDataDeInsercao(), item.getDataDeCadastro(), item.getLoteFormatado(),
                andamento == null ? null : andamento.cortes(),
                andamento == null ? null : andamento.cortados()
        );
    }
}
