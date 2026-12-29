package com.PedroNunesDev.Controle_de_Corte.model;

import com.PedroNunesDev.Controle_de_Corte.enums.FilaCorteStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;

/** Modelo que a gerente pediu para cortar e o encarregado cadastra no sistema. */
@Entity
@Table(name = "fila_corte")
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class FilaCorte {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;

    @Column(name = "nome_modelo", nullable = false)
    private String nomeModelo;

    @Column(nullable = false)
    private Integer quantidade;

    private String observacao;

    @Column(nullable = false)
    private boolean prioridade;

    @Column(nullable = false)
    private Integer posicao;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private FilaCorteStatus status;

    @Column(name = "data_de_insercao", nullable = false)
    private LocalDate dataDeInsercao;

    @Column(name = "data_de_cadastro")
    private LocalDate dataDeCadastro;

    @Column(name = "lote_formatado")
    private String loteFormatado;

    public boolean estaNaFila() {
        return status == FilaCorteStatus.NA_FILA;
    }

    public void cadastrar(String loteFormatado, LocalDate data) {
        this.status = FilaCorteStatus.CADASTRADO;
        this.dataDeCadastro = data;
        this.loteFormatado = loteFormatado;
    }

    public void voltarParaFila() {
        this.status = FilaCorteStatus.NA_FILA;
        this.dataDeCadastro = null;
        this.loteFormatado = null;
    }
}
