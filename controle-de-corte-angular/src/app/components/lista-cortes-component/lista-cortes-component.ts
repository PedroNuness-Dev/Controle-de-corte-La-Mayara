import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, input, linkedSignal, output, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, finalize, Observable, of } from 'rxjs';
import { CorteResponse } from '../../interfaces/corte/CorteResponse';
import { CorteUpdateRequest } from '../../interfaces/corte/CorteUpdate';
import { AvisoService } from '../../services/aviso/aviso-service';
import { ConfirmacaoService } from '../../services/confirmacao/confirmacao-service';
import { CortadorService } from '../../services/cortador/cortador-service';
import { CorteService } from '../../services/corte/corte-service';
import { DivergenciaService } from '../../services/divergencia/divergencia-service';
import { EnfestadorService } from '../../services/enfestador/enfestador-service';
import {
  agruparPorLote,
  compararLotes,
  ehDeOutroMes,
  menorQuantidade,
  paraAtualizacao,
  rotuloOutroMes,
} from '../../utils/corte';
import { lerPreferencia, salvarPreferencia } from '../../utils/preferencia';
import { CorteCardComponent } from '../corte-card-component/corte-card-component';
import { CortesDoLoteComponent } from '../cortes-do-lote-component/cortes-do-lote-component';
import { DivergenciaComponent } from '../divergencia-component/divergencia-component';

const AGRUPAR_POR_LOTE = 'agrupar-cortes-por-lote';
const ULTIMO_LOTE_MINIMIZADO = 'ultimo-lote-minimizado';

@Component({
  selector: 'app-lista-cortes-component',
  imports: [NgTemplateOutlet, CorteCardComponent, CortesDoLoteComponent, DivergenciaComponent],
  templateUrl: './lista-cortes-component.html',
  styleUrl: './lista-cortes-component.scss',
  host: {
    '(document:keydown.escape)': 'encerrarEdicao()',
  },
})
export class ListaCortesComponent {
  private readonly corteService = inject(CorteService);
  private readonly confirmacaoService = inject(ConfirmacaoService);
  private readonly avisoService = inject(AvisoService);

  readonly cortes = input.required<CorteResponse[]>();
  /** O que está filtrando a lista: a aba, em Cortes, ou o mês, no Histórico. */
  readonly filtro = input('');
  readonly destacarUltimoLote = input(false);
  readonly idDoUltimoCriado = input<number | null>(null);
  readonly sinalizarOutroMes = input(false);

  readonly atualizado = output<CorteResponse>();
  readonly cancelado = output<CorteResponse>();
  readonly excluido = output<CorteResponse>();

  protected readonly cortadores = toSignal(
    inject(CortadorService)
      .buscarCortadores()
      .pipe(catchError(() => of([]))),
    { initialValue: [] },
  );
  protected readonly enfestadores = toSignal(
    inject(EnfestadorService)
      .buscarEnfestadores()
      .pipe(catchError(() => of([]))),
    { initialValue: [] },
  );

  protected readonly divergencias = inject(DivergenciaService);
  protected readonly loteAberto = signal('');

  protected readonly lotesParaConferir = computed(() => {
    const divergentes = this.cortes().filter((corte) => this.divergencias.atinge(corte));
    const lotes = new Set(divergentes.map(({ loteFormatado }) => loteFormatado));

    return [...lotes].sort(compararLotes).map((lote) => {
      const cortes = this.divergencias.porLote().get(lote) ?? [];
      return { lote, cortes, menor: menorQuantidade(cortes) };
    });
  });

  protected readonly minimizado = signal(lerPreferencia(ULTIMO_LOTE_MINIMIZADO));
  protected readonly ultimoLote = computed(() => {
    if (!this.destacarUltimoLote()) return null;

    const ativos = this.cortes().filter(({ corteStatus }) => corteStatus !== 'CANCELADO');
    if (!ativos.length) return null;

    const { loteFormatado: lote } = ativos.reduce((a, b) => (b.id > a.id ? b : a));
    const cortes = this.cortes()
      .filter(({ loteFormatado }) => loteFormatado === lote)
      .sort((a, b) => a.id - b.id);

    return { lote, cortes, divergente: cortes.some((corte) => this.divergencias.atinge(corte)) };
  });
  protected readonly cortesDaLista = computed(() => {
    const destacados = this.minimizado() ? [] : (this.ultimoLote()?.cortes ?? []);
    return this.cortes().filter((corte) => !destacados.includes(corte));
  });

  protected readonly agrupando = signal(lerPreferencia(AGRUPAR_POR_LOTE));
  protected readonly lotesAgrupados = computed(() =>
    [...agruparPorLote(this.cortesDaLista())]
      .map(([lote, cortes]) => ({
        lote,
        cortes,
        divergente: cortes.some((corte) => this.divergencias.atinge(corte)),
      }))
      .sort((a, b) => compararLotes(a.lote, b.lote)),
  );

  /** Volta para todos os cortes ao trocar de filtro ou cadastrar um corte. */
  private readonly querConferir = linkedSignal({
    source: () => [this.filtro(), this.idDoUltimoCriado()],
    computation: () => false,
  });
  protected readonly conferindo = computed(
    () => this.querConferir() && this.lotesParaConferir().length > 0,
  );

  protected readonly cortesDoLoteAberto = computed(() =>
    this.divergencias.porLote().get(this.loteAberto()),
  );

  protected readonly idEmEdicao = signal<number | null>(null);
  protected readonly salvando = signal(false);

  protected rotuloOutroMes(corte: CorteResponse): string {
    return this.sinalizarOutroMes() && ehDeOutroMes(corte) ? rotuloOutroMes(corte) : '';
  }

  protected escolherVisao(conferir: boolean): void {
    this.encerrarEdicao();
    this.querConferir.set(conferir);
  }

  protected agrupar(ligado: boolean): void {
    this.agrupando.set(ligado);
    salvarPreferencia(AGRUPAR_POR_LOTE, ligado);
  }

  protected minimizar(minimizado: boolean): void {
    this.encerrarEdicao();
    this.minimizado.set(minimizado);
    salvarPreferencia(ULTIMO_LOTE_MINIMIZADO, minimizado);
  }

  protected encerrarEdicao(): void {
    this.idEmEdicao.set(null);
  }

  protected salvar(corte: CorteResponse, dados: CorteUpdateRequest): void {
    this.executar(this.corteService.atualizarCorte(corte.id, dados), (atualizado) => {
      this.encerrarEdicao();
      this.atualizado.emit(atualizado);
      this.avisoService.sucesso('Corte salvo.');
    });
  }

  protected ativar(corte: CorteResponse): void {
    this.executar(
      this.corteService.atualizarCorte(corte.id, paraAtualizacao(corte)),
      (atualizado) => {
        this.atualizado.emit(atualizado);
        this.avisoService.sucesso('Corte ativado.');
      },
    );
  }

  protected cancelar(corte: CorteResponse): void {
    this.executar(this.corteService.cancelarCorte(corte.id), () => {
      this.cancelado.emit({ ...corte, corteStatus: 'CANCELADO' });
      this.avisoService.sucesso('Corte cancelado.');
    });
  }

  protected async excluir(corte: CorteResponse): Promise<void> {
    const confirmado = await this.confirmacaoService.confirmar({
      titulo: 'Excluir este corte?',
      mensagem:
        `${corte.nomeModelo}, lote ${corte.loteFormatado}, será apagado de vez. ` +
        'Se quiser manter o registro, use a opção Cancelar corte.',
      acao: 'Excluir corte',
    });

    if (!confirmado) return;

    this.executar(this.corteService.excluirCorte(corte.id), () => {
      this.excluido.emit(corte);
      this.avisoService.sucesso('Corte excluído.');
    });
  }

  private executar<T>(operacao: Observable<T>, aoConcluir: (resultado: T) => void): void {
    if (this.salvando()) return;

    this.salvando.set(true);
    operacao.pipe(finalize(() => this.salvando.set(false))).subscribe({
      next: aoConcluir,
      error: () => undefined,
    });
  }
}
