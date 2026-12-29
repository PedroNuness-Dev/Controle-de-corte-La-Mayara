import { Component, computed, ElementRef, inject, input, output, signal } from '@angular/core';
import { CortadorResponse } from '../../interfaces/cortador/CortadorResponse';
import { CorteResponse } from '../../interfaces/corte/CorteResponse';
import { CorteUpdateRequest } from '../../interfaces/corte/CorteUpdate';
import { EnfestadorResponse } from '../../interfaces/enfestador/EnfestadorResponse';
import { ROTULO_STATUS } from '../../utils/corte';
import { CorteEdicaoComponent } from '../corte-edicao-component/corte-edicao-component';

@Component({
  selector: 'app-corte-card-component',
  imports: [CorteEdicaoComponent],
  templateUrl: './corte-card-component.html',
  styleUrl: './corte-card-component.scss',
  host: {
    '(document:click)': 'fecharMenuAoClicarFora($event)',
    '(document:keydown.escape)': 'fecharMenu()',
  },
})
export class CorteCardComponent {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly corte = input.required<CorteResponse>();
  readonly cortadores = input.required<CortadorResponse[]>();
  readonly enfestadores = input.required<EnfestadorResponse[]>();
  readonly recente = input(false);
  readonly outroMes = input('');
  /** Uma linha dentro do bloco do lote, que já mostra o número e o alerta. */
  readonly emLinha = input(false);
  readonly divergente = input(false);
  readonly editando = input(false);
  readonly salvando = input(false);

  readonly verDivergencia = output<void>();
  readonly editar = output<void>();
  readonly salvar = output<CorteUpdateRequest>();
  readonly cancelarEdicao = output<void>();
  readonly cancelarCorte = output<void>();
  readonly ativarCorte = output<void>();
  readonly excluirCorte = output<void>();

  protected readonly menuAberto = signal(false);
  protected readonly rotuloStatus = computed(() => ROTULO_STATUS[this.corte().corteStatus]);
  protected readonly cancelado = computed(() => this.corte().corteStatus === 'CANCELADO');

  protected alternarMenu(): void {
    this.menuAberto.update((aberto) => !aberto);
  }

  protected fecharMenu(): void {
    this.menuAberto.set(false);
  }

  protected fecharMenuAoClicarFora(evento: Event): void {
    if (!this.elemento.nativeElement.contains(evento.target as Node)) {
      this.fecharMenu();
    }
  }
}
