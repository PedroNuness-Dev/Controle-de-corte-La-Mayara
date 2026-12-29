package com.PedroNunesDev.Controle_de_Corte.dto.relatorio;

import java.time.LocalDate;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.function.UnaryOperator;

/** Divide um período em intervalos, com o tamanho escolhido conforme a duração. */
public enum Agrupamento {

    DIA("Dia", UnaryOperator.identity()),
    SEMANA("Semana", inicio -> inicio.plusDays(6)),
    MES("Mês", inicio -> YearMonth.from(inicio).atEndOfMonth()),
    ANO("Ano", inicio -> LocalDate.of(inicio.getYear(), 12, 31));

    private static final Locale BRASIL = Locale.of("pt", "BR");
    private static final DateTimeFormatter DIA_E_MES = DateTimeFormatter.ofPattern("dd/MM");
    private static final DateTimeFormatter MES_E_ANO = DateTimeFormatter.ofPattern("MM/yyyy", BRASIL);

    private final String titulo;
    private final UnaryOperator<LocalDate> fimDoIntervalo;

    Agrupamento(String titulo, UnaryOperator<LocalDate> fimDoIntervalo) {
        this.titulo = titulo;
        this.fimDoIntervalo = fimDoIntervalo;
    }

    public static Agrupamento para(Periodo periodo) {
        if (periodo.dias() <= 31) return DIA;
        if (periodo.dias() <= 93) return SEMANA;
        if (periodo.dias() <= 1096) return MES;
        return ANO;
    }

    public String titulo() {
        return titulo;
    }

    public List<Periodo> dividir(Periodo periodo) {
        List<Periodo> intervalos = new ArrayList<>();

        for (LocalDate inicio = periodo.inicio(); !inicio.isAfter(periodo.fim()); ) {
            LocalDate fim = fimDoIntervalo.apply(inicio);
            if (fim.isAfter(periodo.fim())) fim = periodo.fim();

            intervalos.add(new Periodo(inicio, fim));
            inicio = fim.plusDays(1);
        }
        return intervalos;
    }

    public String rotulo(Periodo intervalo) {
        return switch (this) {
            case DIA -> intervalo.inicio().format(DIA_E_MES);
            case SEMANA -> intervalo.inicio().format(DIA_E_MES) + " a " + intervalo.fim().format(DIA_E_MES);
            case MES -> intervalo.inicio().format(MES_E_ANO);
            case ANO -> String.valueOf(intervalo.inicio().getYear());
        };
    }

    /** Versão que cabe embaixo da barra do gráfico. */
    public String rotuloCurto(Periodo intervalo) {
        return this == SEMANA ? intervalo.inicio().format(DIA_E_MES) : rotulo(intervalo);
    }
}
