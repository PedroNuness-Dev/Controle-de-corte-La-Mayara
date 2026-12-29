package com.PedroNunesDev.Controle_de_Corte.dto.relatorio;

import java.util.List;

/** Um intervalo do gráfico e da tabela. "lotes" é nulo onde não se aplica. */
public record PontoDaEvolucao(String rotulo, String rotuloCurto, long cortes, Long lotes, long pecas) {

    private static final int LINHAS_POR_COLUNA = 16;

    public boolean vazio() {
        return cortes == 0;
    }

    /** Os intervalos com registros, em uma coluna ou em duas quando são muitos para uma página. */
    public static List<List<PontoDaEvolucao>> emColunas(List<PontoDaEvolucao> pontos) {
        List<PontoDaEvolucao> preenchidos = pontos.stream().filter(ponto -> !ponto.vazio()).toList();

        if (preenchidos.size() <= LINHAS_POR_COLUNA) return List.of(preenchidos);

        int metade = (preenchidos.size() + 1) / 2;
        return List.of(preenchidos.subList(0, metade), preenchidos.subList(metade, preenchidos.size()));
    }

    public static long maiorQuantidade(List<PontoDaEvolucao> pontos) {
        return pontos.stream().mapToLong(PontoDaEvolucao::cortes).max().orElse(0);
    }
}
