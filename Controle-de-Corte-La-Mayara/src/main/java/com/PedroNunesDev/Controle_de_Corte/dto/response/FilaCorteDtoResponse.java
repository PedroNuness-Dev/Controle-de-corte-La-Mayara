package com.PedroNunesDev.Controle_de_Corte.dto.response;

import com.PedroNunesDev.Controle_de_Corte.enums.CorteStatus;
import com.PedroNunesDev.Controle_de_Corte.enums.FilaCorteStatus;
import com.PedroNunesDev.Controle_de_Corte.model.Corte;
import com.PedroNunesDev.Controle_de_Corte.model.FilaCorte;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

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
        @JsonFormat(pattern = "dd/MM/yyyy")
        LocalDate dataDeConclusao,
        String loteFormatado,
        List<CorteDaFilaDtoResponse> cortes
) {

    public static FilaCorteDtoResponse de(FilaCorte item, List<Corte> cortes) {
        return new FilaCorteDtoResponse(
                item.getId(), item.getNomeModelo(), item.getQuantidade(), item.getObservacao(), item.isPrioridade(),
                item.getStatus(), item.getDataDeInsercao(), item.getDataDeCadastro(), dataDeConclusao(item, cortes),
                item.getLoteFormatado(), cortes.stream().map(CorteDaFilaDtoResponse::de).toList()
        );
    }

    private static LocalDate dataDeConclusao(FilaCorte item, List<Corte> cortes) {
        boolean tudoCortado = !cortes.isEmpty()
                && cortes.stream().allMatch(corte -> corte.getCorteStatus() == CorteStatus.CORTADO);
        if (!tudoCortado) return null;

        return cortes.stream()
                .map(Corte::getDataDeCorte)
                .filter(Objects::nonNull)
                .max(Comparator.naturalOrder())
                .orElse(item.getDataDeCadastro());
    }
}
