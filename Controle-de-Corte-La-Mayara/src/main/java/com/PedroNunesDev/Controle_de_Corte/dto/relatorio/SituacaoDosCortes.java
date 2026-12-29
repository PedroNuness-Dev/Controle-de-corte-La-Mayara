package com.PedroNunesDev.Controle_de_Corte.dto.relatorio;

import com.PedroNunesDev.Controle_de_Corte.enums.CorteStatus;

public record SituacaoDosCortes(CorteStatus status, long cortes, long parteDosCortes, long pecas, long parteDasPecas) {
}
