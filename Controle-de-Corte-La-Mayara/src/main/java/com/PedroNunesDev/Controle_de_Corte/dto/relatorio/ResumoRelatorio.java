package com.PedroNunesDev.Controle_de_Corte.dto.relatorio;

import com.PedroNunesDev.Controle_de_Corte.enums.CorteStatus;

import java.util.List;

public record ResumoRelatorio(
        Periodo periodo,
        long cortes,
        long pecas,
        List<SituacaoDosCortes> situacoes,
        List<Participacao> cortadores,
        List<Participacao> enfestadores,
        List<LoteDoRelatorio> concluidos,
        List<LoteDoRelatorio> incompletos,
        String comparacao
) {

    public long pecasProduzidas() {
        return concluidos.stream().mapToLong(LoteDoRelatorio::pecas).sum();
    }

    public SituacaoDosCortes cortados() {
        return situacoes.stream().filter(situacao -> situacao.status() == CorteStatus.CORTADO).findFirst().orElseThrow();
    }

    public long cortesFaltantes() {
        return incompletos.stream().mapToLong(lote -> lote.cortes().size() - lote.cortados()).sum();
    }
}
