import { Component, effect, ElementRef, inject, viewChild } from '@angular/core';
import { ConfirmacaoService } from '../../services/confirmacao/confirmacao-service';

@Component({
  selector: 'app-confirmacao-component',
  imports: [],
  templateUrl: './confirmacao-component.html',
  styleUrl: './confirmacao-component.scss',
})
export class ConfirmacaoComponent {
  private readonly confirmacaoService = inject(ConfirmacaoService);
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  protected readonly pedido = this.confirmacaoService.pedido;

  constructor() {
    effect(() => {
      const dialogo = this.dialogo().nativeElement;

      if (this.pedido()) {
        dialogo.showModal();
      } else if (dialogo.open) {
        dialogo.close();
      }
    });
  }

  protected responder(confirmado: boolean): void {
    this.confirmacaoService.responder(confirmado);
  }
}
