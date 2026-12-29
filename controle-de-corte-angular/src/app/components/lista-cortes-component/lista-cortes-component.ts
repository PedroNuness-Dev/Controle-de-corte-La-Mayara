import { Component, computed, inject, input, output, signal } from '@angular/core';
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
import { ehDeOutroMes, paraAtualizacao, rotuloOutroMes } from '../../utils/corte';
import { CorteCardComponent } from '../corte-card-component/corte-card-component';
import { DivergenciaComponent } from '../divergencia-component/divergencia-component';

@Component({
  selector: 'app-lista-cortes-component',
  imports: [CorteCardComponent, DivergenciaComponent],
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
  readonly idRecente = input<number | null>(null);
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
  protected readonly soDivergentes = signal(false);
  protected readonly loteAberto = signal('');

  protected readonly lotesDivergentes = computed(() => {
    const divergentes = this.cortes().filter((corte) => this.divergencias.atinge(corte));
    return new Set(divergentes.map(({ loteFormatado }) => loteFormatado)).size;
  });

  protected readonly exibidos = computed(() => {
    if (!this.soDivergentes() || !this.lotesDivergentes()) return this.cortes();

    return this.cortes().filter(
      (corte) => this.divergencias.atinge(corte) || corte.id === this.idRecente(),
    );
  });

  protected readonly cortesDoLoteAberto = computed(() =>
    this.divergencias.porLote().get(this.loteAberto()),
  );

  protected readonly idEmEdicao = signal<number | null>(null);
  protected readonly salvando = signal(false);

  protected rotuloOutroMes(corte: CorteResponse): string {
    return this.sinalizarOutroMes() && ehDeOutroMes(corte) ? rotuloOutroMes(corte) : '';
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
