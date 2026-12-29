import { Component, computed, input, output } from '@angular/core';
import { CortadorResponse } from '../../interfaces/cortador/CortadorResponse';
import { CorteResponse } from '../../interfaces/corte/CorteResponse';
import { CorteUpdateRequest } from '../../interfaces/corte/CorteUpdate';
import { EnfestadorResponse } from '../../interfaces/enfestador/EnfestadorResponse';
import { menorQuantidade, ROTULO_STATUS } from '../../utils/corte';
import { CorteEdicaoComponent } from '../corte-edicao-component/corte-edicao-component';

export interface CorteEditado {
  corte: CorteResponse;
  dados: CorteUpdateRequest;
}

@Component({
  selector: 'app-cortes-do-lote-component',
  imports: [CorteEdicaoComponent],
  templateUrl: './cortes-do-lote-component.html',
  styleUrl: './cortes-do-lote-component.scss',
})
export class CortesDoLoteComponent {
  readonly cortes = input.required<CorteResponse[]>();
  readonly editavel = input(false);
  readonly cortadores = input<CortadorResponse[]>([]);
  readonly enfestadores = input<EnfestadorResponse[]>([]);
  readonly idEmEdicao = input<number | null>(null);
  readonly salvando = input(false);

  readonly editar = output<number>();
  readonly salvar = output<CorteEditado>();
  readonly cancelarEdicao = output<void>();

  protected readonly rotulos = ROTULO_STATUS;
  protected readonly menor = computed(() => menorQuantidade(this.cortes()));
}
