package com.PedroNunesDev.Controle_de_Corte.dto.relatorio;

import java.util.List;

public record EvolucaoRelatorio(
        Periodo periodo,
        Agrupamento agrupamento,
        List<PontoDaEvolucao> pontos,
        long cortes,
        long lotes,
        long pecas,
        long cancelados
) {

    public long maiorQuantidade() {
        return PontoDaEvolucao.maiorQuantidade(pontos);
    }

    public List<List<PontoDaEvolucao>> colunas() {
        return PontoDaEvolucao.emColunas(pontos);
    }
}
