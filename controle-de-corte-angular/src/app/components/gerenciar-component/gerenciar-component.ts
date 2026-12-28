import { Component, inject, signal } from '@angular/core';
import { finalize, Observable } from 'rxjs';
import { AvisoService } from '../../services/aviso/aviso-service';
import { ConfirmacaoService } from '../../services/confirmacao/confirmacao-service';
import { LoteService } from '../../services/lote/lote-service';
import { EquipeComponent } from '../equipe-component/equipe-component';

@Component({
  selector: 'app-gerenciar-component',
  imports: [EquipeComponent],
  templateUrl: './gerenciar-component.html',
  styleUrl: './gerenciar-component.scss',
})
export class GerenciarComponent {
  private readonly loteService = inject(LoteService);
  private readonly confirmacaoService = inject(ConfirmacaoService);
  private readonly avisoService = inject(AvisoService);

  protected readonly loteAtual = signal('');
  protected readonly ocupado = signal(false);

  constructor() {
    this.buscarLote();
  }

  protected async incrementar(): Promise<void> {
    const confirmado = await this.confirmacaoService.confirmar({
      titulo: 'Incrementar o lote?',
      mensagem: `O lote ${this.loteAtual()} avança um número, e os próximos cortes usam o novo lote.`,
      acao: 'Incrementar',
      tipo: 'comum',
    });

    if (confirmado) this.ajustar(this.loteService.incrementarLote(), 'Lote incrementado.');
  }

  protected async decrementar(): Promise<void> {
    const confirmado = await this.confirmacaoService.confirmar({
      titulo: 'Decrementar o lote?',
      mensagem: `O lote ${this.loteAtual()} volta um número. Use só para corrigir um incremento feito por engano.`,
      acao: 'Decrementar',
    });

    if (confirmado) this.ajustar(this.loteService.decrementarLote(), 'Lote decrementado.');
  }

  private ajustar(operacao: Observable<void>, mensagem: string): void {
    this.ocupado.set(true);
    operacao.pipe(finalize(() => this.ocupado.set(false))).subscribe({
      next: () => {
        this.avisoService.sucesso(mensagem);
        this.buscarLote();
      },
      error: () => undefined,
    });
  }

  private buscarLote(): void {
    this.loteService.buscarLote().subscribe({
      next: ({ numero_lote }) => this.loteAtual.set(numero_lote),
      error: () => undefined,
    });
  }
}
