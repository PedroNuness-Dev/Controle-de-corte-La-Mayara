package com.PedroNunesDev.Controle_de_Corte.repository;

import com.PedroNunesDev.Controle_de_Corte.dto.response.AnaliseQuantidadePecasCorte;
import com.PedroNunesDev.Controle_de_Corte.dto.response.QuantidadeCortesMesResponse;
import com.PedroNunesDev.Controle_de_Corte.dto.response.QuantidadePecasPorLote;
import com.PedroNunesDev.Controle_de_Corte.enums.CorteStatus;
import com.PedroNunesDev.Controle_de_Corte.model.Corte;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface CorteRepository extends JpaRepository<Corte,Long> {

    @Query("SELECT c FROM Corte c" +
            " WHERE c.dataDeRegistro BETWEEN :diaPrimeiro AND :diaUltimo" +
            " OR (c.corteStatus <> CORTADO AND c.corteStatus <> CANCELADO)" +
            " ORDER BY c.nomeModelo ASC")
    List<Corte> buscarPorMes(@Param("diaPrimeiro") LocalDate diaPrimeiro,@Param("diaUltimo") LocalDate diaUltimo);

    @Query("SELECT c FROM Corte c" +
            " WHERE c.dataDeRegistro BETWEEN :diaPrimeiro AND :diaUltimo" +
            " AND c.corteStatus = :status" +
            " ORDER BY c.nomeModelo ASC")
    List<Corte> buscarPorMesEPorStatus(@Param("diaPrimeiro") LocalDate diaPrimeiro, @Param("diaUltimo") LocalDate diaUltimo, @Param("status") CorteStatus status);

    @Query("SELECT c FROM Corte c" +
            " WHERE c.corteStatus = :status" +
            " ORDER BY c.nomeModelo ASC")
    List<Corte> buscarPorStatus(@Param("status") CorteStatus status);

    @Query("SELECT c FROM Corte c" +
            " WHERE (LOWER(c.nomeModelo) LIKE CONCAT(LOWER(:nome), '%') " +
            " OR LOWER(c.loteFormatado) LIKE CONCAT(LOWER(:nome), '%'))" +
            " ORDER BY c.nomeModelo ASC")
    List<Corte> buscarPorNomeOuLote(@Param("nome") String nome, @Param("diaPrimeiro") LocalDate diaPrimeiro, @Param("diaUltimo") LocalDate diaUltimo);


    @Query("""
    SELECT c FROM Corte c
    WHERE c.corteStatus <> CANCELADO
    AND c.loteFormatado IN (
        SELECT d.loteFormatado FROM Corte d
        WHERE d.corteStatus <> CANCELADO
        GROUP BY d.loteFormatado
        HAVING MIN(d.quantidadeTotal) <> MAX(d.quantidadeTotal)
    )
    ORDER BY c.dataDeRegistro, c.nomeModelo
""")
    List<Corte> buscarDeLotesComQuantidadesDiferentes();

    @Query("""
    SELECT
     COUNT(c),
     COALESCE(SUM(CASE WHEN c.corteStatus = 'PENDENTE' THEN 1 ELSE 0 END),0),
     COALESCE(SUM(CASE WHEN c.corteStatus = 'ENFESTADO' THEN 1 ELSE 0 END),0),
     COALESCE(SUM(CASE WHEN c.corteStatus = 'CORTADO' THEN 1 ELSE 0 END),0),
     COALESCE(SUM(CASE WHEN c.corteStatus = 'CANCELADO' THEN 1 ELSE 0 END),0)
     FROM Corte c
    WHERE c.dataDeRegistro BETWEEN :diaPrimeiro AND :diaUltimo
""")
    QuantidadeCortesMesResponse quantidadeCortesRegistrados(@Param("diaPrimeiro") LocalDate diaPrimeiro, @Param("diaUltimo") LocalDate diaUltimo);

    @Query("""
    SELECT
     COALESCE(SUM(c.quantidadeTotal),0),
     COALESCE(SUM(CASE WHEN c.corteStatus = 'CORTADO' THEN c.quantidadeTotal ELSE 0 END),0),
     COALESCE(SUM(CASE WHEN c.corteStatus = 'ENFESTADO' THEN c.quantidadeTotal ELSE 0 END),0),
     COALESCE(SUM(CASE WHEN c.corteStatus = 'PENDENTE' THEN c.quantidadeTotal ELSE 0 END),0),
     COALESCE(SUM(CASE WHEN c.corteStatus = 'CANCELADO' THEN c.quantidadeTotal ELSE 0 END),0)
     FROM Corte c
    WHERE c.dataDeRegistro BETWEEN :diaPrimeiro AND :diaUltimo
""")
    AnaliseQuantidadePecasCorte quantidadeDePecasRegistrados(@Param("diaPrimeiro") LocalDate diaPrimeiro, @Param("diaUltimo") LocalDate diaUltimo);

    @Query("""
    SELECT
        c.loteFormatado,
        COALESCE(SUM(c.quantidadeTotal),0),
        COUNT(c)
    FROM Corte c
    WHERE c.dataDeRegistro BETWEEN :diaPrimeiro AND :diaUltimo
    AND c.corteStatus = CORTADO
    GROUP BY c.loteFormatado
""")
    List<QuantidadePecasPorLote> quantidadeDePecasPorLote(@Param("diaPrimeiro") LocalDate diaPrimeiro, @Param("diaUltimo") LocalDate diaUltimo);
}
