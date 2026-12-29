package com.PedroNunesDev.Controle_de_Corte.controller;

import com.PedroNunesDev.Controle_de_Corte.dto.request.FilaCorteDtoRequest;
import com.PedroNunesDev.Controle_de_Corte.dto.request.LoteDaFilaDtoRequest;
import com.PedroNunesDev.Controle_de_Corte.dto.request.NovosCortesDtoRequest;
import com.PedroNunesDev.Controle_de_Corte.dto.request.OrdemDaFilaDtoRequest;
import com.PedroNunesDev.Controle_de_Corte.dto.response.FilaCorteDtoResponse;
import com.PedroNunesDev.Controle_de_Corte.dto.response.LoteDtoResponse;
import com.PedroNunesDev.Controle_de_Corte.dto.response.LoteRecenteDtoResponse;
import com.PedroNunesDev.Controle_de_Corte.service.FilaCorteService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/fila")
@CrossOrigin("*")
@RequiredArgsConstructor
@Tag(name = "Fila de cortes", description = "Modelos que a gerente pediu e o encarregado cadastra")
public class FilaCorteController {

    private final FilaCorteService filaCorteService;

    @GetMapping
    public ResponseEntity<List<FilaCorteDtoResponse>> buscarFila() {

        return ResponseEntity.ok(filaCorteService.buscarFila());
    }

    @GetMapping("/em-corte")
    public ResponseEntity<List<FilaCorteDtoResponse>> buscarEmCorte() {

        return ResponseEntity.ok(filaCorteService.buscarEmCorte());
    }

    @GetMapping("/concluidos")
    public ResponseEntity<List<FilaCorteDtoResponse>> buscarConcluidos(
            @RequestParam LocalDate dataInicial,
            @RequestParam LocalDate dataFinal
    ) {

        return ResponseEntity.ok(filaCorteService.buscarConcluidos(dataInicial, dataFinal));
    }

    @GetMapping("/lotes-recentes")
    public ResponseEntity<List<LoteRecenteDtoResponse>> buscarLotesRecentes() {

        return ResponseEntity.ok(filaCorteService.buscarLotesRecentes());
    }

    @GetMapping("/novo-lote")
    public ResponseEntity<LoteDtoResponse> buscarNovoLote() {

        return ResponseEntity.ok(filaCorteService.buscarNovoLote());
    }

    @PostMapping
    public ResponseEntity<FilaCorteDtoResponse> adicionar(@RequestBody @Valid FilaCorteDtoRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED).body(filaCorteService.adicionar(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<FilaCorteDtoResponse> atualizar(@PathVariable Long id, @RequestBody @Valid FilaCorteDtoRequest request) {

        return ResponseEntity.ok(filaCorteService.atualizar(id, request));
    }

    @PutMapping("/ordem")
    public ResponseEntity<List<FilaCorteDtoResponse>> ordenar(@RequestBody @Valid OrdemDaFilaDtoRequest request) {

        return ResponseEntity.ok(filaCorteService.ordenar(request.ids()));
    }

    @PatchMapping("/{id}/prioridade")
    public ResponseEntity<FilaCorteDtoResponse> mudarPrioridade(@PathVariable Long id, @RequestParam boolean ativa) {

        return ResponseEntity.ok(filaCorteService.mudarPrioridade(id, ativa));
    }

    @PostMapping("/{id}/cortes")
    public ResponseEntity<FilaCorteDtoResponse> cadastrarCortes(@PathVariable Long id, @RequestBody @Valid NovosCortesDtoRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED).body(filaCorteService.cadastrarCortes(id, request));
    }

    @PatchMapping("/{id}/cadastrar")
    public ResponseEntity<FilaCorteDtoResponse> cadastrar(@PathVariable Long id, @RequestBody LoteDaFilaDtoRequest request) {

        return ResponseEntity.ok(filaCorteService.cadastrar(id, request.loteFormatado()));
    }

    @PatchMapping("/{id}/lote")
    public ResponseEntity<FilaCorteDtoResponse> informarLote(@PathVariable Long id, @RequestBody LoteDaFilaDtoRequest request) {

        return ResponseEntity.ok(filaCorteService.informarLote(id, request.loteFormatado()));
    }

    @PatchMapping("/{id}/voltar")
    public ResponseEntity<FilaCorteDtoResponse> voltarParaFila(@PathVariable Long id) {

        return ResponseEntity.ok(filaCorteService.voltarParaFila(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> excluir(@PathVariable Long id) {

        filaCorteService.excluir(id);

        return ResponseEntity.noContent().build();
    }
}
