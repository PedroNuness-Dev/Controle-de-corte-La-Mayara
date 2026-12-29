import { CdkDragHandle } from '@angular/cdk/drag-drop';
import { Component, computed, input, output, viewChild } from '@angular/core';
import { ItemDaFila } from '../../interfaces/fila/ItemDaFila';
import { MenuComponent, OpcaoDeMenu } from '../menu-component/menu-component';

export type AcaoDaFila =
  | 'prioridade'
  | 'cadastrar'
  | 'ja-cadastrado'
  | 'editar'
  | 'topo'
  | 'subir'
  | 'descer'
  | 'excluir';

@Component({
  selector: 'app-item-fila-component',
  imports: [CdkDragHandle, MenuComponent],
  templateUrl: './item-fila-component.html',
  styleUrl: './item-fila-component.scss',
})
export class ItemFilaComponent {
  readonly item = input.required<ItemDaFila>();
  readonly posicao = input(0);
  readonly total = input(0);
  readonly movel = input(false);
  readonly ocupado = input(false);
  readonly acao = output<AcaoDaFila>();

  private readonly menu = viewChild(MenuComponent);
  readonly menuAberto = computed(() => this.menu()?.aberto() ?? false);

  protected readonly opcoes = computed<OpcaoDeMenu<AcaoDaFila>[]>(() => {
    const primeiro = this.posicao() === 1;
    const ultimo = this.posicao() === this.total();
    const opcoes: OpcaoDeMenu<AcaoDaFila>[] = [{ id: 'editar', rotulo: 'Editar', icone: 'edit' }];

    if (this.movel() && !primeiro) {
      opcoes.push(
        { id: 'topo', rotulo: 'Mover para o topo', icone: 'vertical_align_top' },
        { id: 'subir', rotulo: 'Subir', icone: 'arrow_upward' },
      );
    }
    if (this.movel() && !ultimo) {
      opcoes.push({ id: 'descer', rotulo: 'Descer', icone: 'arrow_downward' });
    }
    return [
      ...opcoes,
      { id: 'ja-cadastrado', rotulo: 'Já cadastrei em Cortes', icone: 'check' },
      { id: 'excluir', rotulo: 'Excluir', icone: 'delete', perigo: true },
    ];
  });
}
