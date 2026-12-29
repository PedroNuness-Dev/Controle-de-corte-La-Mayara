package com.PedroNunesDev.Controle_de_Corte.controller;

import com.PedroNunesDev.Controle_de_Corte.dto.response.AnaliseCortesResponse;
import com.PedroNunesDev.Controle_de_Corte.dto.response.QuantidadeCortesMesResponse;
import com.PedroNunesDev.Controle_de_Corte.service.PdfService;
import com.PedroNunesDev.Controle_de_Corte.service.RelatorioService;
import io.swagger.v3.oas.annotations.Parameter;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/relatorio")
@CrossOrigin("*")
@RequiredArgsConstructor
public class RelatorioController {

    private final RelatorioService relatorioService;
    private final PdfService pdfService;

    @GetMapping("/quantidade/registros")
    public ResponseEntity<QuantidadeCortesMesResponse> buscarQuantidadeCortesRegistradosMes(@RequestParam Integer mes, @RequestParam Integer ano){

        QuantidadeCortesMesResponse quantidadeCortesMesResponse = relatorioService.buscarCortesRegistradosNoMes(mes,ano);

        return ResponseEntity.ok(quantidadeCortesMesResponse);
    }

    @GetMapping("/analise")
    public ResponseEntity<AnaliseCortesResponse> buscarAnaliseMensal(
            @Parameter(
                    description = "Data inicial para realizar a análise de cortes",
                    example = "2026-01-01"
            )
            @RequestParam LocalDate dataInicial,
            @Parameter(
                    description = "Data final para realizar a análise de cortes",
                    example = "2026-01-01"
            )
            @RequestParam LocalDate dataFinal
    ){

        AnaliseCortesResponse analiseCortesResponse = relatorioService.buscarAnaliseDeCortesEColaboradores(dataInicial, dataFinal);

        return ResponseEntity.ok(analiseCortesResponse);
    }

    @GetMapping(value = "/cortes/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> relatorioCortes(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicial,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFinal,
            @Parameter(description = "Inclui a lista de lotes, com cada corte, a partir da segunda página")
            @RequestParam(defaultValue = "false") boolean listarLotes) {

        return responderPdf("relatorio-cortes.pdf", pdfService.gerarResumo(dataInicial, dataFinal, listarLotes));
    }

    @GetMapping(value = "/pessoas/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> relatorioPorPessoa(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicial,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFinal,
            @Parameter(description = "IDs dos cortadores", example = "1,2")
            @RequestParam(defaultValue = "") List<Long> cortadores,
            @Parameter(description = "IDs dos enfestadores", example = "3")
            @RequestParam(defaultValue = "") List<Long> enfestadores) {

        return responderPdf("relatorio-pessoas.pdf",
                pdfService.gerarPorPessoa(dataInicial, dataFinal, cortadores, enfestadores));
    }

    @GetMapping(value = "/evolucao/pdf", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> relatorioEvolucao(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataInicial,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate dataFinal) {

        return responderPdf("relatorio-evolucao.pdf", pdfService.gerarEvolucao(dataInicial, dataFinal));
    }

    private ResponseEntity<byte[]> responderPdf(String nome, byte[] pdf) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.inline().filename(nome).build().toString())
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
}
