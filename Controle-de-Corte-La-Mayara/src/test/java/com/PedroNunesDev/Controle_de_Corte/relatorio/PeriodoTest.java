package com.PedroNunesDev.Controle_de_Corte.relatorio;

import com.PedroNunesDev.Controle_de_Corte.dto.relatorio.Agrupamento;
import com.PedroNunesDev.Controle_de_Corte.dto.relatorio.Periodo;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class PeriodoTest {

    @Test
    void deveCompararMesCompletoComOMesAnterior() {
        Periodo outubro = periodo("2026-10-01", "2026-10-31");

        assertEquals(periodo("2026-09-01", "2026-09-30"), outubro.anterior());
        assertEquals("em setembro", outubro.descricaoDoAnterior());
    }

    @Test
    void deveCompararMesParcialComAMesmaQuantidadeDeDias() {
        Periodo parcial = periodo("2026-10-01", "2026-10-10");

        assertEquals(periodo("2026-09-21", "2026-09-30"), parcial.anterior());
        assertEquals("nos 10 dias anteriores", parcial.descricaoDoAnterior());
    }

    @Test
    void deveRecusarPeriodoInvertido() {
        assertThrows(IllegalArgumentException.class, () -> periodo("2026-10-31", "2026-10-01"));
    }

    @Test
    void deveEscolherOAgrupamentoPelaDuracao() {
        assertEquals(Agrupamento.DIA, Agrupamento.para(periodo("2026-10-01", "2026-10-31")));
        assertEquals(Agrupamento.SEMANA, Agrupamento.para(periodo("2026-07-01", "2026-09-30")));
        assertEquals(Agrupamento.MES, Agrupamento.para(periodo("2026-01-01", "2026-12-31")));
        assertEquals(Agrupamento.ANO, Agrupamento.para(periodo("2020-01-01", "2026-12-31")));
    }

    @Test
    void deveDividirSemFalhasNemSobras() {
        List<Periodo> meses = Agrupamento.MES.dividir(periodo("2026-01-15", "2026-03-10"));

        assertEquals(List.of(
                periodo("2026-01-15", "2026-01-31"),
                periodo("2026-02-01", "2026-02-28"),
                periodo("2026-03-01", "2026-03-10")
        ), meses);
    }

    private static Periodo periodo(String inicio, String fim) {
        return new Periodo(LocalDate.parse(inicio), LocalDate.parse(fim));
    }
}
