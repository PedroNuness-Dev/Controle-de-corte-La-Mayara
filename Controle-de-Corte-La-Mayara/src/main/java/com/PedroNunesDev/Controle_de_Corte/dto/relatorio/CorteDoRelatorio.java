package com.PedroNunesDev.Controle_de_Corte.dto.relatorio;

import com.PedroNunesDev.Controle_de_Corte.enums.CorteStatus;

import java.time.LocalDate;
import java.util.Collection;

public record CorteDoRelatorio(
        Long id,
        String lote,
        String modelo,
        Integer quantidade,
        CorteStatus status,
        LocalDate registro,
        LocalDate cortadoEm,
        Long idEnfestador,
        String enfestador,
        Long idCortador,
        String cortador
) {

    public CorteDoRelatorio {
        quantidade = quantidade == null ? 0 : quantidade;
    }

    public boolean cortado() {
        return status == CorteStatus.CORTADO;
    }

    public boolean cancelado() {
        return status == CorteStatus.CANCELADO;
    }

    public static long somarPecas(Collection<CorteDoRelatorio> cortes) {
        return cortes.stream().mapToLong(CorteDoRelatorio::quantidade).sum();
    }
}
