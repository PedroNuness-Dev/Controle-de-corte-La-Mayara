import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { catchError, forkJoin, map, of } from 'rxjs';
import { Entrada } from '../../directives/entrada';
import { FilaService } from '../../services/fila/fila-service';
import { LoteService } from '../../services/lote/lote-service';
import { CampoComponent } from '../campo-component/campo-component';

function proximoDe(lote: string): string {
  const [numero, ano] = lote.split('/');
  return `${Number(numero) + 1}/${ano}`;
}

@Component({
  selector: 'app-opcoes-de-lote-component',
  imports: [ReactiveFormsModule, CampoComponent, Entrada],
  templateUrl: './opcoes-de-lote-component.html',
  styleUrl: './opcoes-de-lote-component.scss',
})
export class OpcoesDeLoteComponent implements OnInit {
  private readonly loteService = inject(LoteService);
  private readonly filaService = inject(FilaService);

  readonly controle = input.required<FormControl<boolean>>();
  readonly daFila = input(false);

  protected readonly loteAtual = signal('');
  protected readonly novoLote = signal('');
  protected readonly loteAtualVazio = computed(
    () => this.loteAtual() !== '' && this.loteAtual() === this.novoLote(),
  );

  ngOnInit(): void {
    const atual = this.loteService.buscarLote().pipe(map(({ numero_lote }) => numero_lote));

    const lotes = this.daFila()
      ? forkJoin([
          atual,
          this.filaService.buscarNovoLote().pipe(map(({ numero_lote }) => numero_lote)),
        ])
      : atual.pipe(map((lote) => [lote, proximoDe(lote)]));

    lotes.pipe(catchError(() => of(['', '']))).subscribe(([loteAtual, novoLote]) => {
      this.loteAtual.set(loteAtual);
      this.novoLote.set(novoLote);
    });
  }
}
