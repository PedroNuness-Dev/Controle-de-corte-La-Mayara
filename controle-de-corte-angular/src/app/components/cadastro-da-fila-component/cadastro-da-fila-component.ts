import { Component, ElementRef, inject, input, OnInit, output } from '@angular/core';
import { FormControl, NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Entrada } from '../../directives/entrada';
import { NovosCortes } from '../../interfaces/corte/NovosCortes';
import { ItemDaFila } from '../../interfaces/fila/ItemDaFila';
import { paraIso } from '../../utils/data';
import { controleDoNome, focarPrimeiroErro } from '../../utils/formulario';
import { obrigatorio, quantidadeValida } from '../../validators/corte-validators';
import { CampoComponent } from '../campo-component/campo-component';
import { NomesDosCortesComponent } from '../nomes-dos-cortes-component/nomes-dos-cortes-component';
import { OpcoesDeLoteComponent } from '../opcoes-de-lote-component/opcoes-de-lote-component';

@Component({
  selector: 'app-cadastro-da-fila-component',
  imports: [
    ReactiveFormsModule,
    CampoComponent,
    Entrada,
    NomesDosCortesComponent,
    OpcoesDeLoteComponent,
  ],
  templateUrl: './cadastro-da-fila-component.html',
  styleUrl: './cadastro-da-fila-component.scss',
})
export class CadastroDaFilaComponent implements OnInit {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly item = input.required<ItemDaFila>();
  readonly salvando = input(false);
  readonly salvar = output<NovosCortes>();
  readonly cancelar = output<void>();

  protected readonly formulario = this.fb.group({
    cortes: this.fb.array<FormControl<string>>([]),
    quantidade: this.fb.control<number | null>(null, quantidadeValida),
    dataDeRegistro: [paraIso(new Date()), obrigatorio('Informe a data de registro')],
    observacao: [''],
    novoLote: [true],
  });
  protected readonly campos = this.formulario.controls;

  ngOnInit(): void {
    this.campos.quantidade.setValue(this.item().quantidade);
    this.campos.cortes.push(controleDoNome(`${this.item().nomeModelo} `));
  }

  protected enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      focarPrimeiroErro(this.elemento);
      return;
    }

    const { cortes, ...dados } = this.formulario.getRawValue();
    this.salvar.emit({ ...dados, cortes: cortes.map((corte) => corte.trim()) } as NovosCortes);
  }
}
