import { Component, ElementRef, inject, output, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Entrada } from '../../directives/entrada';
import { CorteResponse } from '../../interfaces/corte/CorteResponse';
import { NovosCortes } from '../../interfaces/corte/NovosCortes';
import { CorteService } from '../../services/corte/corte-service';
import { paraIso } from '../../utils/data';
import { controleDoNome, focarPrimeiroErro } from '../../utils/formulario';
import { obrigatorio, quantidadeValida } from '../../validators/corte-validators';
import { CampoComponent } from '../campo-component/campo-component';
import { NomesDosCortesComponent } from '../nomes-dos-cortes-component/nomes-dos-cortes-component';
import { OpcoesDeLoteComponent } from '../opcoes-de-lote-component/opcoes-de-lote-component';

@Component({
  selector: 'app-novo-corte-component',
  imports: [
    ReactiveFormsModule,
    CampoComponent,
    Entrada,
    NomesDosCortesComponent,
    OpcoesDeLoteComponent,
  ],
  templateUrl: './novo-corte-component.html',
  styleUrl: './novo-corte-component.scss',
})
export class NovoCorteComponent {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly corteService = inject(CorteService);

  readonly criados = output<CorteResponse[]>();
  readonly cancelar = output<void>();

  protected readonly salvando = signal(false);

  protected readonly formulario = this.fb.group({
    cortes: this.fb.array([controleDoNome()]),
    quantidade: this.fb.control<number | null>(null, quantidadeValida),
    dataDeRegistro: [paraIso(new Date()), obrigatorio('Informe a data de registro')],
    observacao: [''],
    novoLote: [false],
  });

  protected readonly campos = this.formulario.controls;

  protected enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      focarPrimeiroErro(this.elemento);
      return;
    }

    this.salvando.set(true);
    this.corteService
      .adicionarCortes(this.formulario.getRawValue() as NovosCortes)
      .pipe(finalize(() => this.salvando.set(false)))
      .subscribe({
        next: (criados) => this.criados.emit(criados),
        error: () => undefined,
      });
  }
}
