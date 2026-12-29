package com.PedroNunesDev.Controle_de_Corte.dto.response;

import com.PedroNunesDev.Controle_de_Corte.enums.CorteStatus;
import com.PedroNunesDev.Controle_de_Corte.model.Corte;
import com.fasterxml.jackson.annotation.JsonFormat;

import java.time.LocalDate;

public record CorteDaFilaDtoResponse(
        Long id,
        String nomeModelo,
        CorteStatus status,
        String enfestador,
        String cortador,
        @JsonFormat(pattern = "dd/MM/yyyy")
        LocalDate dataDeCorte
) {

    public static CorteDaFilaDtoResponse de(Corte corte) {
        return new CorteDaFilaDtoResponse(
                corte.getId(), corte.getNomeModelo(), corte.getCorteStatus(),
                corte.getEnfestador() == null ? null : corte.getEnfestador().getNome(),
                corte.getCortador() == null ? null : corte.getCortador().getNome(),
                corte.getDataDeCorte()
        );
    }
}
