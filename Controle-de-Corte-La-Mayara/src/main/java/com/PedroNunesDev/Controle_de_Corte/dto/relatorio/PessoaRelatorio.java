package com.PedroNunesDev.Controle_de_Corte.dto.relatorio;

import java.util.List;

public record PessoaRelatorio(
        String nome,
        String funcao,
        long cortes,
        long pecas,
        long parteDosCortes,
        long parteDasPecas,
        long lotes,
        Agrupamento agrupamento,
        List<PontoDaEvolucao> pontos
) {

    public long maiorQuantidade() {
        return PontoDaEvolucao.maiorQuantidade(pontos);
    }

    public List<List<PontoDaEvolucao>> colunas() {
        return PontoDaEvolucao.emColunas(pontos);
    }

    public long pecasPorCorte() {
        return cortes == 0 ? 0 : Math.round((double) pecas / cortes);
    }
}
