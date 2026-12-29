package com.PedroNunesDev.Controle_de_Corte.service;

import com.PedroNunesDev.Controle_de_Corte.dto.relatorio.Periodo;
import com.openhtmltopdf.outputdevice.helper.BaseRendererBuilder.FontStyle;
import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class PdfService {

    private static final ZoneId FUSO_BRASIL = ZoneId.of("America/Sao_Paulo");
    private static final String RECURSOS = "relatorio/"; // src/main/resources/relatorio
    private static final List<Integer> PESOS_DA_FONTE = List.of(500, 700, 800);

    private final RelatorioProducaoService relatorioProducaoService;
    private final TemplateEngine templateEngine;

    // Lidos uma vez só, na subida da aplicação
    private final String logo = carregarImagem("logo-la-mayara.png");
    private final String boneca = carregarImagem("logo.png");
    private final Map<Integer, byte[]> fontes = PESOS_DA_FONTE.stream()
            .collect(Collectors.toMap(Function.identity(), peso -> carregar("fontes/Nunito-" + peso + ".ttf")));

    public PdfService(RelatorioProducaoService relatorioProducaoService, TemplateEngine templateEngine) {
        this.relatorioProducaoService = relatorioProducaoService;
        this.templateEngine = templateEngine;
    }

    public byte[] gerarResumo(LocalDate dataInicial, LocalDate dataFinal, boolean listarLotes) {

        Periodo periodo = new Periodo(dataInicial, dataFinal);
        LocalDate hoje = LocalDate.now(FUSO_BRASIL);

        return gerar("relatorios/resumo", periodo, hoje, Map.of(
                "resumo", relatorioProducaoService.montarResumo(periodo, hoje),
                "listarLotes", listarLotes
        ));
    }

    public byte[] gerarPorPessoa(LocalDate dataInicial, LocalDate dataFinal, List<Long> cortadores, List<Long> enfestadores) {

        Periodo periodo = new Periodo(dataInicial, dataFinal);

        return gerar("relatorios/pessoas", periodo, LocalDate.now(FUSO_BRASIL), Map.of(
                "pessoas", relatorioProducaoService.montarPorPessoa(periodo, cortadores, enfestadores)
        ));
    }

    public byte[] gerarEvolucao(LocalDate dataInicial, LocalDate dataFinal) {

        Periodo periodo = new Periodo(dataInicial, dataFinal);

        return gerar("relatorios/evolucao", periodo, LocalDate.now(FUSO_BRASIL), Map.of(
                "evolucao", relatorioProducaoService.montarEvolucao(periodo)
        ));
    }

    private byte[] gerar(String template, Periodo periodo, LocalDate hoje, Map<String, Object> dados) {
        Context context = new Context();
        context.setVariables(dados);
        context.setVariable("periodo", periodo);
        context.setVariable("hoje", hoje);
        context.setVariable("logo", logo);
        context.setVariable("boneca", boneca);

        return converterParaPdf(templateEngine.process(template, context));
    }

    private byte[] converterParaPdf(String html) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            PdfRendererBuilder builder = new PdfRendererBuilder();
            builder.useFastMode();
            fontes.forEach((peso, fonte) ->
                    builder.useFont(() -> new ByteArrayInputStream(fonte), "Nunito", peso, FontStyle.NORMAL, true));
            builder.withHtmlContent(html, null); // null: imagens e fontes já vão embutidas
            builder.toStream(out);
            builder.run();
            return out.toByteArray();
        } catch (IOException e) {
            throw new UncheckedIOException("Falha ao gerar o PDF do relatório", e);
        }
    }

    private static String carregarImagem(String nome) {
        return "data:image/png;base64," + Base64.getEncoder().encodeToString(carregar(nome));
    }

    private static byte[] carregar(String nome) {
        try (var in = new ClassPathResource(RECURSOS + nome).getInputStream()) {
            return in.readAllBytes();
        } catch (IOException e) {
            throw new UncheckedIOException("Recurso do relatório não encontrado: " + nome, e);
        }
    }
}
