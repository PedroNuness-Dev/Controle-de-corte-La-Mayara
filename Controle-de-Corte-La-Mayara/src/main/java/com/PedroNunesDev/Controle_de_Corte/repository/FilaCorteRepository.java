package com.PedroNunesDev.Controle_de_Corte.repository;

import com.PedroNunesDev.Controle_de_Corte.model.Corte;
import com.PedroNunesDev.Controle_de_Corte.model.FilaCorte;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface FilaCorteRepository extends Repository<FilaCorte, Long> {

    FilaCorte save(FilaCorte item);

    Optional<FilaCorte> findById(Long id);

    void delete(FilaCorte item);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT f FROM FilaCorte f WHERE f.id = :id")
    Optional<FilaCorte> buscarParaCadastrar(@Param("id") Long id);

    @Query("SELECT COUNT(c) > 0 FROM Corte c WHERE c.loteFormatado = :lote")
    boolean loteTemCortes(@Param("lote") String lote);

    @Query("SELECT f FROM FilaCorte f WHERE f.status = NA_FILA ORDER BY f.posicao, f.id")
    List<FilaCorte> buscarFila();

    @Query("""
    SELECT f FROM FilaCorte f
    WHERE f.status = CADASTRADO
    AND (
        f.loteFormatado IS NULL
        OR EXISTS (SELECT 1 FROM Corte c WHERE c.loteFormatado = f.loteFormatado AND c.corteStatus IN (PENDENTE, ENFESTADO))
        OR NOT EXISTS (SELECT 1 FROM Corte c WHERE c.loteFormatado = f.loteFormatado AND c.corteStatus = CORTADO)
    )
    ORDER BY f.prioridade DESC, f.dataDeCadastro, f.id
""")
    List<FilaCorte> buscarEmCorte();

    @Query("""
    SELECT f FROM FilaCorte f
    WHERE f.status = CADASTRADO
    AND EXISTS (SELECT 1 FROM Corte c WHERE c.loteFormatado = f.loteFormatado AND c.corteStatus = CORTADO)
    AND NOT EXISTS (SELECT 1 FROM Corte c WHERE c.loteFormatado = f.loteFormatado AND c.corteStatus IN (PENDENTE, ENFESTADO))
    AND COALESCE(
        (SELECT MAX(c.dataDeCorte) FROM Corte c WHERE c.loteFormatado = f.loteFormatado AND c.corteStatus = CORTADO),
        f.dataDeCadastro
    ) BETWEEN :inicio AND :fim
""")
    List<FilaCorte> buscarConcluidos(@Param("inicio") LocalDate inicio, @Param("fim") LocalDate fim);

    @Query("""
    SELECT c FROM Corte c
    LEFT JOIN FETCH c.enfestador
    LEFT JOIN FETCH c.cortador
    WHERE c.loteFormatado IN :lotes
    AND c.corteStatus <> CANCELADO
    ORDER BY c.id
""")
    List<Corte> buscarCortes(@Param("lotes") Collection<String> lotes);

    @Query("SELECT c FROM Corte c WHERE c.corteStatus <> CANCELADO ORDER BY c.id DESC")
    List<Corte> buscarUltimosCortes(Limit limite);
}
