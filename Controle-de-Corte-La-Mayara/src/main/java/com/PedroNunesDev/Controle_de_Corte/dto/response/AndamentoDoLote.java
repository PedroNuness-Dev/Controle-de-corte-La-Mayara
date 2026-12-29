package com.PedroNunesDev.Controle_de_Corte.dto.response;

public record AndamentoDoLote(
        String loteFormatado,
        Long cortes,
        Long cortados
) {
}
