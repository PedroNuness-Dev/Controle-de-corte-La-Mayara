package com.PedroNunesDev.Controle_de_Corte.dto.response;

public record QuantidadePecasPorLote(
        String lote,
        Long quantidade,
        Long numeroDeCortes
) {
}
