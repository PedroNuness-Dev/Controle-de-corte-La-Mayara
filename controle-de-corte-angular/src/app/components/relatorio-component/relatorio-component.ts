import { HttpErrorResponse } from '@angular/common/http';
import { Component, ElementRef, inject, OnDestroy, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl, SafeUrl } from '@angular/platform-browser';
import { finalize } from 'rxjs';
import { Entrada } from '../../directives/entrada';
import { AvisoService } from '../../services/aviso/aviso-service';
import { RelatorioService } from '../../services/relatorio/relatorio-service';
import { paraIso } from '../../utils/data';
import { focarPrimeiroErro } from '../../utils/formulario';
import { obrigatorio } from '../../validators/corte-validators';
import { naoAntesDe } from '../../validators/periodo-validators';
import { CabecalhoComponent } from '../cabecalho-component/cabecalho-component';
import { CampoComponent } from '../campo-component/campo-component';

interface Relatorio {
  arquivo: Blob;
  endereco: string;
  previa: SafeResourceUrl;
  link: SafeUrl;
}

function primeiroDiaDoMes(): Date {
  const hoje = new Date();
  return new Date(hoje.getFullYear(), hoje.getMonth(), 1);
}

@Component({
  selector: 'app-relatorio-component',
  imports: [ReactiveFormsModule, CabecalhoComponent, CampoComponent, Entrada],
  templateUrl: './relatorio-component.html',
  styleUrl: './relatorio-component.scss',
})
export class RelatorioComponent implements OnDestroy {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly relatorioService = inject(RelatorioService);
  private readonly avisoService = inject(AvisoService);

  protected readonly gerando = signal(false);
  protected readonly relatorio = signal<Relatorio | null>(null);

  protected readonly formulario = this.fb.group({
    dataInicial: [paraIso(primeiroDiaDoMes()), obrigatorio('Informe a data inicial')],
    dataFinal: this.fb.control(paraIso(new Date()), [
      obrigatorio('Informe a data final'),
      naoAntesDe('dataInicial', 'A data final é antes da inicial'),
    ]),
  });

  protected readonly campos = this.formulario.controls;

  constructor() {
    this.campos.dataInicial.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => this.campos.dataFinal.updateValueAndValidity());

    this.formulario.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.fechar());
  }

  ngOnDestroy(): void {
    this.fechar();
  }

  protected visualizar(): void {
    this.gerar((arquivo) => this.abrir(arquivo));
  }

  protected baixar(): void {
    const gerado = this.relatorio();

    if (gerado) {
      this.salvar(gerado.arquivo);
    } else {
      this.gerar((arquivo) => this.salvar(arquivo));
    }
  }

  protected fechar(): void {
    const gerado = this.relatorio();
    if (!gerado) return;

    URL.revokeObjectURL(gerado.endereco);
    this.relatorio.set(null);
  }

  private gerar(aoReceber: (arquivo: Blob) => void): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      focarPrimeiroErro(this.elemento);
      return;
    }

    const { dataInicial, dataFinal } = this.formulario.getRawValue();

    this.gerando.set(true);
    this.relatorioService
      .gerarRelatorioCortesPdf(dataInicial, dataFinal)
      .pipe(finalize(() => this.gerando.set(false)))
      .subscribe({
        next: aoReceber,
        error: (erro: Error) =>
          this.avisoService.erro(
            erro instanceof HttpErrorResponse
              ? 'O relatório não foi gerado. Verifique a rede e tente de novo.'
              : erro.message,
          ),
      });
  }

  private abrir(arquivo: Blob): void {
    this.fechar();
    const endereco = URL.createObjectURL(arquivo);

    this.relatorio.set({
      arquivo,
      endereco,
      previa: this.sanitizer.bypassSecurityTrustResourceUrl(endereco),
      link: this.sanitizer.bypassSecurityTrustUrl(endereco),
    });
  }

  private salvar(arquivo: Blob): void {
    const { dataInicial, dataFinal } = this.formulario.getRawValue();

    this.relatorioService.baixarArquivo(
      arquivo,
      `relatorio-cortes_${dataInicial}_a_${dataFinal}.pdf`,
    );
  }
}
