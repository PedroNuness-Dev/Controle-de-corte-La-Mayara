package com.PedroNunesDev.Controle_de_Corte.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public record NovosCortesDtoRequest(
        @NotEmpty(message = "Informe pelo menos um corte")
        List<@NotBlank(message = "Nome do corte obrigatório")
             @Size(max = 255, message = "O nome do corte pode ter até 255 letras") String> cortes,
        @NotNull(message = "Quantidade obrigatória")
        @Positive(message = "A quantidade deve ser maior que zero")
        Integer quantidade,
        @NotNull(message = "Data de registro obrigatória")
        LocalDate dataDeRegistro,
        String observacao,
        @NotNull(message = "Informe se os cortes abrem um novo lote")
        Boolean novoLote
) {
}
