package com.PedroNunesDev.Controle_de_Corte.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record FilaCorteDtoRequest(
        @NotBlank(message = "Nome do modelo obrigatório")
        @Size(max = 255, message = "O nome do modelo pode ter até 255 letras")
        String nomeModelo,
        @NotNull(message = "Quantidade obrigatória")
        @Positive(message = "A quantidade deve ser maior que zero")
        Integer quantidade,
        @Size(max = 500, message = "A observação pode ter até 500 letras")
        String observacao,
        @NotNull(message = "Informe se o modelo é prioridade")
        Boolean prioridade
) {
}
