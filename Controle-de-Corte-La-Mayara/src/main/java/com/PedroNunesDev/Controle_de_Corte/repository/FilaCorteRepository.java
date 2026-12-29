package com.PedroNunesDev.Controle_de_Corte.repository;

import com.PedroNunesDev.Controle_de_Corte.dto.response.AndamentoDoLote;
import com.PedroNunesDev.Controle_de_Corte.model.Corte;
import com.PedroNunesDev.Controle_de_Corte.model.FilaCorte;
import org.springframework.data.domain.Limit;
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

    @Query("SELECT f FROM FilaCorte f WHERE f.status = NA_FILA ORDER BY f.posicao, f.id")
    List<FilaCorte> buscarFila();

    @Query("""
    SELECT f FROM FilaCorte f
    WHERE f.status = CADASTRADO
    AND f.dataDeCadastro BETWEEN :inicio AND :fim
    ORDER BY f.dataDeCadastro DESC, f.id DESC
""")
    List<FilaCorte> buscarCadastrados(@Param("inicio") LocalDate inicio, @Param("fim") LocalDate fim);

    @Query("""
    SELECT new com.PedroNunesDev.Controle_de_Corte.dto.response.AndamentoDoLote(
        c.loteFormatado, COUNT(c), SUM(CASE WHEN c.corteStatus = CORTADO THEN 1L ELSE 0L END)
    )
    FROM Corte c
    WHERE c.loteFormatado IN :lotes
    AND c.corteStatus <> CANCELADO
    GROUP BY c.loteFormatado
""")
    List<AndamentoDoLote> buscarAndamento(@Param("lotes") Collection<String> lotes);

    @Query("SELECT c FROM Corte c WHERE c.corteStatus <> CANCELADO ORDER BY c.id DESC")
    List<Corte> buscarUltimosCortes(Limit limite);
}
