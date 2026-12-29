package com.PedroNunesDev.Controle_de_Corte.repository;

import com.PedroNunesDev.Controle_de_Corte.dto.relatorio.CorteDoRelatorio;
import com.PedroNunesDev.Controle_de_Corte.model.Corte;
import com.PedroNunesDev.Controle_de_Corte.model.Cortador;
import com.PedroNunesDev.Controle_de_Corte.model.Enfestador;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

public interface RelatorioRepository extends Repository<Corte, Long> {

    @Query("""
    SELECT new com.PedroNunesDev.Controle_de_Corte.dto.relatorio.CorteDoRelatorio(
        c.id, c.loteFormatado, c.nomeModelo, c.quantidadeTotal, c.corteStatus,
        c.dataDeRegistro, c.dataDeCorte, e.id, e.nome, k.id, k.nome
    )
    FROM Corte c
    LEFT JOIN c.enfestador e
    LEFT JOIN c.cortador k
    WHERE c.dataDeRegistro BETWEEN :inicio AND :fim
    ORDER BY c.dataDeRegistro, c.id
""")
    List<CorteDoRelatorio> buscarCortesRegistrados(@Param("inicio") LocalDate inicio, @Param("fim") LocalDate fim);

    /** Traz os lotes com registro no período por inteiro, inclusive os cortes registrados fora dele. */
    @Query("""
    SELECT new com.PedroNunesDev.Controle_de_Corte.dto.relatorio.CorteDoRelatorio(
        c.id, c.loteFormatado, c.nomeModelo, c.quantidadeTotal, c.corteStatus,
        c.dataDeRegistro, c.dataDeCorte, e.id, e.nome, k.id, k.nome
    )
    FROM Corte c
    LEFT JOIN c.enfestador e
    LEFT JOIN c.cortador k
    WHERE c.corteStatus <> CANCELADO
    AND c.dataDeRegistro IS NOT NULL
    AND c.loteFormatado IN (
        SELECT p.loteFormatado FROM Corte p
        WHERE p.corteStatus <> CANCELADO
        AND p.dataDeRegistro BETWEEN :inicio AND :fim
    )
    ORDER BY c.dataDeRegistro, c.id
""")
    List<CorteDoRelatorio> buscarCortesDosLotes(@Param("inicio") LocalDate inicio, @Param("fim") LocalDate fim);

    @Query("SELECT c FROM Cortador c WHERE c.id IN :ids ORDER BY c.nome")
    List<Cortador> buscarCortadores(@Param("ids") Collection<Long> ids);

    @Query("SELECT e FROM Enfestador e WHERE e.id IN :ids ORDER BY e.nome")
    List<Enfestador> buscarEnfestadores(@Param("ids") Collection<Long> ids);
}
