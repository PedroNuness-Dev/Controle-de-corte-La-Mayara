import { Component, ElementRef, inject, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { finalize, Observable, of, switchMap, tap } from 'rxjs';
import { Entrada } from '../../directives/entrada';
import { CorteResponse } from '../../interfaces/corte/CorteResponse';
import { CorteService } from '../../services/corte/corte-service';
import { LoteService } from '../../services/lote/lote-service';
import { paraIso } from '../../utils/data';
import { focarPrimeiroErro } from '../../utils/formulario';
import { obrigatorio, quantidadeValida } from '../../validators/corte-validators';
import { CampoComponent } from '../campo-component/campo-component';

type TipoLote = 'atual' | 'novo';

@Component({
  selector: 'app-novo-corte-component',
  imports: [ReactiveFormsModule, CampoComponent, Entrada],
  templateUrl: './novo-corte-component.html',
  styleUrl: './novo-corte-component.scss',
})
export class NovoCorteComponent {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly corteService = inject(CorteService);
  private readonly loteService = inject(LoteService);

  readonly criado = output<CorteResponse>();
  readonly loteIncrementado = output<void>();
  readonly cancelar = output<void>();

  protected readonly salvando = signal(false);

  protected readonly formulario = this.fb.group({
    nomeModelo: ['', obrigatorio('Informe o nome do modelo')],
    quantidadeTotal: this.fb.control<number | null>(null, quantidadeValida),
    dataDeRegistro: [paraIso(new Date()), obrigatorio('Informe a data de registro')],
    observacao: [''],
    tipoLote: this.fb.control<TipoLote>('atual'),
  });

  protected readonly campos = this.formulario.controls;

  protected enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      focarPrimeiroErro(this.elemento);
      return;
    }

    const { tipoLote, ...corte } = this.formulario.getRawValue();

    this.salvando.set(true);
    this.prepararLote(tipoLote)
      .pipe(
        switchMap(() => this.corteService.adicionarCorte(corte)),
        finalize(() => this.salvando.set(false)),
      )
      .subscribe({
        next: (criado) => this.criado.emit(criado),
        error: () => undefined,
      });
  }

  /** Volta a opção para "atual" após incrementar, para uma nova tentativa não pular um lote. */
  private prepararLote(tipoLote: TipoLote): Observable<unknown> {
    if (tipoLote === 'atual') return of(null);

    return this.loteService.incrementarLote().pipe(
      tap(() => {
        this.campos.tipoLote.setValue('atual');
        this.loteIncrementado.emit();
      }),
    );
  }
}
