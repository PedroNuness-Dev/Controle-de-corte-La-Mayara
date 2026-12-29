import { HttpErrorResponse } from '@angular/common/http';
import { Component, effect, ElementRef, inject, OnDestroy, signal, untracked } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl, SafeUrl } from '@angular/platform-browser';
import { finalize } from 'rxjs';
import { Entrada } from '../../directives/entrada';
import { PedidoDeRelatorio, TipoDeRelatorio } from '../../interfaces/relatorio/PedidoDeRelatorio';
import { AvisoService } from '../../services/aviso/aviso-service';
import { ConfirmacaoService } from '../../services/confirmacao/confirmacao-service';
import { RelatorioService } from '../../services/relatorio/relatorio-service';
import { paraIso, passaDeMeses } from '../../utils/data';
import { focarPrimeiroErro } from '../../utils/formulario';
import { obrigatorio } from '../../validators/corte-validators';
import { naoAntesDe } from '../../validators/periodo-validators';
import { CabecalhoComponent } from '../cabecalho-component/cabecalho-component';
import { CampoComponent } from '../campo-component/campo-component';
import { SelecaoPessoasComponent } from '../selecao-pessoas-component/selecao-pessoas-component';

const TIPOS: { valor: TipoDeRelatorio; titulo: string; texto: string; arquivo: string }[] = [
  {
    valor: 'resumo',
    titulo: 'Resumo da produção',
    texto: 'Peças produzidas, status dos cortes e equipe',
    arquivo: 'resumo-producao',
  },
  {
    valor: 'pessoas',
    titulo: 'Por pessoa',
    texto: 'Participação de cada cortador ou enfestador',
    arquivo: 'relatorio-pessoas',
  },
  {
    valor: 'evolucao',
    titulo: 'Evolução dos registros',
    texto: 'Cortes registrados e lotes novos ao longo do período',
    arquivo: 'evolucao-registros',
  },
];

const MESES_SEM_AVISO = 3;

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
  imports: [
    ReactiveFormsModule,
    CabecalhoComponent,
    CampoComponent,
    Entrada,
    SelecaoPessoasComponent,
  ],
  templateUrl: './relatorio-component.html',
  styleUrl: './relatorio-component.scss',
})
export class RelatorioComponent implements OnDestroy {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly sanitizer = inject(DomSanitizer);
  private readonly relatorioService = inject(RelatorioService);
  private readonly avisoService = inject(AvisoService);
  private readonly confirmacaoService = inject(ConfirmacaoService);

  protected readonly tipos = TIPOS;

  protected readonly gerando = signal(false);
  protected readonly relatorio = signal<Relatorio | null>(null);

  protected readonly cortadores = signal<number[]>([]);
  protected readonly enfestadores = signal<number[]>([]);
  protected readonly faltaPessoa = signal(false);

  protected readonly formulario = this.fb.group({
    tipo: this.fb.control<TipoDeRelatorio>('resumo'),
    listarLotes: false,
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

    effect(() => {
      this.cortadores();
      this.enfestadores();
      untracked(() => {
        this.faltaPessoa.set(false);
        this.fechar();
      });
    });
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

  private async gerar(aoReceber: (arquivo: Blob) => void): Promise<void> {
    if (!this.preenchido()) return;

    const pedido = this.montarPedido();
    if (this.podeFicarGrande(pedido) && !(await this.confirmarTamanho())) return;

    this.gerando.set(true);
    this.relatorioService
      .gerarPdf(pedido)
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

  private preenchido(): boolean {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      focarPrimeiroErro(this.elemento);
      return false;
    }

    const { tipo, cortadores, enfestadores } = this.montarPedido();
    this.faltaPessoa.set(tipo === 'pessoas' && !cortadores.length && !enfestadores.length);

    return !this.faltaPessoa();
  }

  private montarPedido(): PedidoDeRelatorio {
    return {
      ...this.formulario.getRawValue(),
      cortadores: this.cortadores(),
      enfestadores: this.enfestadores(),
    };
  }

  private podeFicarGrande(pedido: PedidoDeRelatorio): boolean {
    return (
      pedido.tipo === 'resumo' &&
      pedido.listarLotes &&
      passaDeMeses(pedido.dataInicial, pedido.dataFinal, MESES_SEM_AVISO)
    );
  }

  private confirmarTamanho(): Promise<boolean> {
    return this.confirmacaoService.confirmar({
      titulo: 'Este PDF pode ficar grande',
      mensagem:
        `O período passa de ${MESES_SEM_AVISO} meses. A lista de lotes pode ocupar dezenas de páginas ` +
        'e demorar para abrir. Sem a lista, o relatório cabe em uma página.',
      acao: 'Gerar mesmo assim',
      tipo: 'comum',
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
    const { tipo, dataInicial, dataFinal } = this.formulario.getRawValue();
    const { arquivo: nome } = TIPOS.find(({ valor }) => valor === tipo)!;

    this.relatorioService.baixarArquivo(arquivo, `${nome}_${dataInicial}_a_${dataFinal}.pdf`);
  }
}
