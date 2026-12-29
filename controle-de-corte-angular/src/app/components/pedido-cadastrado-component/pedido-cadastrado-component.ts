import { Component, computed, input, output, viewChild } from '@angular/core';
import { CorteDaFila, ItemDaFila } from '../../interfaces/fila/ItemDaFila';
import { MenuComponent, OpcaoDeMenu } from '../menu-component/menu-component';

export type AcaoDoPedido = 'lote' | 'voltar' | 'excluir';

@Component({
  selector: 'app-pedido-cadastrado-component',
  imports: [MenuComponent],
  templateUrl: './pedido-cadastrado-component.html',
  styleUrl: './pedido-cadastrado-component.scss',
})
export class PedidoCadastradoComponent {
  readonly item = input.required<ItemDaFila>();
  readonly ocupado = input(false);
  readonly acao = output<AcaoDoPedido>();

  private readonly menu = viewChild(MenuComponent);
  readonly menuAberto = computed(() => this.menu()?.aberto() ?? false);

  protected readonly resumo = computed(() => {
    const { cortes, dataDeConclusao } = this.item();
    const cortados = cortes.filter(({ status }) => status === 'CORTADO').length;

    if (!cortes.length) return 'Sem cortes ativos neste lote';
    return dataDeConclusao
      ? 'Tudo cortado'
      : `${cortados} de ${cortes.length} ${cortes.length === 1 ? 'corte cortado' : 'cortes cortados'}`;
  });

  protected readonly opcoes = computed<OpcaoDeMenu<AcaoDoPedido>[]>(() => [
    {
      id: 'lote',
      rotulo: this.item().loteFormatado ? 'Trocar o lote' : 'Informar o lote',
      icone: 'sell',
    },
    { id: 'voltar', rotulo: 'Voltar para a fila', icone: 'undo' },
    { id: 'excluir', rotulo: 'Excluir', icone: 'delete', perigo: true },
  ]);

  protected situacao({ status, enfestador, cortador, dataDeCorte }: CorteDaFila): string {
    if (status === 'CORTADO') {
      return ['Cortado', cortador && `por ${cortador}`, dataDeCorte && `em ${dataDeCorte}`]
        .filter(Boolean)
        .join(' ');
    }
    if (status === 'ENFESTADO') return enfestador ? `Enfestado por ${enfestador}` : 'Enfestado';
    return 'Pendente';
  }
}
