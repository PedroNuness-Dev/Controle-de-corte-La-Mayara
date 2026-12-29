package com.PedroNunesDev.Controle_de_Corte.dto.request;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public record OrdemDaFilaDtoRequest(
        @NotEmpty(message = "Informe a nova ordem da fila")
        List<@NotNull Long> ids
) {
}
