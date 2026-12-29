package com.PedroNunesDev.Controle_de_Corte.dto.relatorio;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.TextStyle;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

public record Periodo(LocalDate inicio, LocalDate fim) {

    private static final Locale BRASIL = Locale.of("pt", "BR");

    public Periodo {
        if (inicio.isAfter(fim)) {
            throw new IllegalArgumentException("Data inicial não pode ser posterior a data final");
        }
    }

    public boolean contem(LocalDate data) {
        return data != null && !data.isBefore(inicio) && !data.isAfter(fim);
    }

    public long dias() {
        return ChronoUnit.DAYS.between(inicio, fim) + 1;
    }

    public Periodo anterior() {
        LocalDate fimAnterior = inicio.minusDays(1);

        return mesesCompletos()
                ? new Periodo(inicio.minusMonths(meses()), fimAnterior)
                : new Periodo(inicio.minusDays(dias()), fimAnterior);
    }

    /** Como citar o período anterior em uma comparação: "em setembro", "nos 10 dias anteriores". */
    public String descricaoDoAnterior() {
        if (!mesesCompletos()) {
            return dias() == 1 ? "no dia anterior" : "nos " + dias() + " dias anteriores";
        }
        if (meses() > 1) {
            return "nos " + meses() + " meses anteriores";
        }
        return "em " + inicio.minusMonths(1).getMonth().getDisplayName(TextStyle.FULL, BRASIL);
    }

    private boolean mesesCompletos() {
        return inicio.getDayOfMonth() == 1 && fim.equals(YearMonth.from(fim).atEndOfMonth());
    }

    private long meses() {
        return ChronoUnit.MONTHS.between(YearMonth.from(inicio), YearMonth.from(fim)) + 1;
    }
}
