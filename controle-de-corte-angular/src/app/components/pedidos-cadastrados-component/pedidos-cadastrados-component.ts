import { Component, computed, inject, input, output, signal, viewChildren } from '@angular/core';
import { finalize, Observable } from 'rxjs';
import { ItemDaFila } from '../../interfaces/fila/ItemDaFila';
import { AvisoService } from '../../services/aviso/aviso-service';
import { ConfirmacaoService } from '../../services/confirmacao/confirmacao-service';
import { FilaService } from '../../services/fila/fila-service';
import { EscolhaLoteComponent } from '../escolha-lote-component/escolha-lote-component';
import {
  AcaoDoPedido,
  PedidoCadastradoComponent,
} from '../pedido-cadastrado-component/pedido-cadastrado-component';

@Component({
  selector: 'app-pedidos-cadastrados-component',
  imports: [EscolhaLoteComponent, PedidoCadastradoComponent],
  templateUrl: './pedidos-cadastrados-component.html',
  styleUrl: './pedidos-cadastrados-component.scss',
})
export class PedidosCadastradosComponent {
  private readonly filaService = inject(FilaService);
  private readonly avisoService = inject(AvisoService);
  private readonly confirmacaoService = inject(ConfirmacaoService);
  private readonly pedidos = viewChildren(PedidoCadastradoComponent);

  readonly itens = input.required<ItemDaFila[]>();
  readonly mudou = output<void>();

  protected readonly salvando = signal(false);
  protected readonly escolhendoLote = signal<ItemDaFila | null>(null);

  readonly emUso = computed(
    () =>
      this.salvando() ||
      this.escolhendoLote() !== null ||
      this.pedidos().some((pedido) => pedido.menuAberto()),
  );

  protected agir(item: ItemDaFila, acao: AcaoDoPedido): void {
    if (acao === 'lote') this.escolhendoLote.set(item);
    if (acao === 'voltar') this.voltarParaFila(item);
    if (acao === 'excluir') this.excluir(item);
  }

  protected informarLote(item: ItemDaFila, lote: string | null): void {
    if (!lote) return;

    this.executar(this.filaService.informarLote(item.id, lote), 'Lote salvo.', () =>
      this.escolhendoLote.set(null),
    );
  }

  private async voltarParaFila({ id, nomeModelo, loteFormatado }: ItemDaFila): Promise<void> {
    const confirmado =
      !loteFormatado ||
      (await this.confirmacaoService.confirmar({
        titulo: 'Mandar de volta para a fila?',
        mensagem: `Os cortes do lote ${loteFormatado} continuam cadastrados. Se foi engano, exclua-os na tela Cortes.`,
        acao: 'Mandar para a fila',
        tipo: 'comum',
      }));

    if (confirmado) {
      this.executar(this.filaService.voltarParaFila(id), `${nomeModelo} voltou para a fila.`);
    }
  }

  private async excluir({ id, nomeModelo }: ItemDaFila): Promise<void> {
    const confirmado = await this.confirmacaoService.confirmar({
      titulo: 'Excluir este modelo?',
      mensagem: `${nomeModelo} sai desta lista. Os cortes já cadastrados não são apagados.`,
      acao: 'Excluir modelo',
    });

    if (confirmado) this.executar(this.filaService.excluir(id), 'Modelo excluído.');
  }

  private executar(operacao: Observable<unknown>, aviso: string, aoConcluir?: () => void): void {
    if (this.salvando()) return;

    this.salvando.set(true);
    operacao
      .pipe(
        finalize(() => {
          this.salvando.set(false);
          this.mudou.emit();
        }),
      )
      .subscribe({
        next: () => {
          aoConcluir?.();
          this.avisoService.sucesso(aviso);
        },
        error: () => undefined,
      });
  }
}
