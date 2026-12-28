import { Injectable, signal } from '@angular/core';

export interface PedidoDeConfirmacao {
  titulo: string;
  mensagem: string;
  acao: string;
  tipo?: 'perigo' | 'comum';
}

@Injectable({
  providedIn: 'root',
})
export class ConfirmacaoService {
  private resolver?: (confirmado: boolean) => void;
  private readonly pedidoAtual = signal<PedidoDeConfirmacao | null>(null);

  readonly pedido = this.pedidoAtual.asReadonly();

  confirmar(pedido: PedidoDeConfirmacao): Promise<boolean> {
    this.responder(false);
    this.pedidoAtual.set(pedido);
    return new Promise((resolve) => (this.resolver = resolve));
  }

  responder(confirmado: boolean): void {
    this.pedidoAtual.set(null);
    this.resolver?.(confirmado);
    this.resolver = undefined;
  }
}
