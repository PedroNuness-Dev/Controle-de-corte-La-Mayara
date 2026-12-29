import { Component, inject, output, signal, viewChild } from '@angular/core';
import { finalize } from 'rxjs';
import { ItemDaFila } from '../../interfaces/fila/ItemDaFila';
import { semAvisoDeErro } from '../../interceptors/erro-interceptor';
import { FilaService } from '../../services/fila/fila-service';
import { sincronizar } from '../../utils/sincronizacao';
import { EstadoListaComponent } from '../estado-lista-component/estado-lista-component';
import { PedidosCadastradosComponent } from '../pedidos-cadastrados-component/pedidos-cadastrados-component';

@Component({
  selector: 'app-fila-em-corte-component',
  imports: [EstadoListaComponent, PedidosCadastradosComponent],
  templateUrl: './fila-em-corte-component.html',
})
export class FilaEmCorteComponent {
  private readonly filaService = inject(FilaService);
  private readonly pedidos = viewChild(PedidosCadastradosComponent);

  readonly mudou = output<void>();

  readonly itens = signal<ItemDaFila[]>([]);
  protected readonly carregando = signal(false);
  protected readonly falhou = signal(false);

  private readonly sincronizacao = sincronizar({
    buscar: () => this.filaService.buscarEmCorte(semAvisoDeErro()),
    receber: (itens) => this.receber(itens),
    pausada: () => this.carregando() || (this.pedidos()?.emUso() ?? false),
  });

  constructor() {
    this.recarregar();
  }

  recarregar(): void {
    this.falhou.set(false);
    this.carregando.set(true);
    this.sincronizacao.descartarBusca();
    this.filaService
      .buscarEmCorte()
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: (itens) => this.receber(itens),
        error: () => this.falhou.set(true),
      });
  }

  protected atualizar(): void {
    this.recarregar();
    this.mudou.emit();
  }

  private receber(itens: ItemDaFila[]): void {
    this.falhou.set(false);
    this.itens.set(itens);
  }
}
