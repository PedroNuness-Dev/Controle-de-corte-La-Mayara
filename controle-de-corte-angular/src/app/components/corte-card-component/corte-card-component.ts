import { Component, computed, input, output } from '@angular/core';
import { CortadorResponse } from '../../interfaces/cortador/CortadorResponse';
import { CorteResponse } from '../../interfaces/corte/CorteResponse';
import { CorteUpdateRequest } from '../../interfaces/corte/CorteUpdate';
import { EnfestadorResponse } from '../../interfaces/enfestador/EnfestadorResponse';
import { ROTULO_STATUS } from '../../utils/corte';
import { CorteEdicaoComponent } from '../corte-edicao-component/corte-edicao-component';
import { MenuComponent, OpcaoDeMenu } from '../menu-component/menu-component';

type OpcaoDoCorte = 'editar' | 'cancelar' | 'ativar' | 'excluir';

@Component({
  selector: 'app-corte-card-component',
  imports: [CorteEdicaoComponent, MenuComponent],
  templateUrl: './corte-card-component.html',
  styleUrl: './corte-card-component.scss',
})
export class CorteCardComponent {
  readonly corte = input.required<CorteResponse>();
  readonly cortadores = input.required<CortadorResponse[]>();
  readonly enfestadores = input.required<EnfestadorResponse[]>();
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

  protected readonly rotuloStatus = computed(() => ROTULO_STATUS[this.corte().corteStatus]);
  protected readonly opcoes = computed<OpcaoDeMenu<OpcaoDoCorte>[]>(() => [
    { id: 'editar', rotulo: 'Editar', icone: 'edit' },
    this.corte().corteStatus === 'CANCELADO'
      ? { id: 'ativar', rotulo: 'Ativar corte', icone: 'restore' }
      : { id: 'cancelar', rotulo: 'Cancelar corte', icone: 'block' },
    { id: 'excluir', rotulo: 'Excluir corte', icone: 'delete', perigo: true },
  ]);

  protected escolher(opcao: OpcaoDoCorte): void {
    const acoes = {
      editar: this.editar,
      cancelar: this.cancelarCorte,
      ativar: this.ativarCorte,
      excluir: this.excluirCorte,
    };
    acoes[opcao].emit();
  }
}
