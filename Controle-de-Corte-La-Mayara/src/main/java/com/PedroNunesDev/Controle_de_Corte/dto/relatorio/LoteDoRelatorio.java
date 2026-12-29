package com.PedroNunesDev.Controle_de_Corte.dto.relatorio;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.Collection;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

/** Um lote é um modelo: conta uma vez, mesmo com vários cortes (malha, tecido, forro). */
public record LoteDoRelatorio(String numero, List<CorteDoRelatorio> cortes) {

    public static List<LoteDoRelatorio> agrupar(Collection<CorteDoRelatorio> cortes) {
        return cortes.stream()
                .filter(corte -> !corte.cancelado())
                .collect(Collectors.groupingBy(CorteDoRelatorio::lote, LinkedHashMap::new, Collectors.toList()))
                .entrySet().stream()
                .map(grupo -> new LoteDoRelatorio(grupo.getKey(), grupo.getValue()))
                .sorted(Comparator.comparing(LoteDoRelatorio::registro))
                .toList();
    }

    public LocalDate registro() {
        return cortes.stream().map(CorteDoRelatorio::registro).min(Comparator.naturalOrder()).orElseThrow();
    }

    /** Só dá para montar a quantidade da menor parte. */
    public long pecas() {
        return cortes.stream().mapToLong(CorteDoRelatorio::quantidade).min().orElse(0);
    }

    public boolean quantidadesDiferentes() {
        return cortes.stream().map(CorteDoRelatorio::quantidade).distinct().count() > 1;
    }

    public long cortados() {
        return cortes.stream().filter(CorteDoRelatorio::cortado).count();
    }

    public boolean concluido() {
        return cortados() == cortes.size();
    }

    public boolean concluidoAte(LocalDate data) {
        return concluido() && cortes.stream()
                .map(CorteDoRelatorio::cortadoEm)
                .filter(Objects::nonNull)
                .noneMatch(cortadoEm -> cortadoEm.isAfter(data));
    }

    public long diasAberto(LocalDate hoje) {
        return Math.max(0, ChronoUnit.DAYS.between(registro(), hoje));
    }
}
