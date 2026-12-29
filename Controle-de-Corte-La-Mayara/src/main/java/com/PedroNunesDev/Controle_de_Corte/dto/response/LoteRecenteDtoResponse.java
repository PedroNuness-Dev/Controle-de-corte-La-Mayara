package com.PedroNunesDev.Controle_de_Corte.dto.response;

import java.util.List;

public record LoteRecenteDtoResponse(
        String loteFormatado,
        List<String> cortes
) {
}
