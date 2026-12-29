import { Component, ElementRef, inject, input, OnInit, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { Entrada } from '../../directives/entrada';
import { DadosDoItem, ItemDaFila } from '../../interfaces/fila/ItemDaFila';
import { focarPrimeiroErro } from '../../utils/formulario';
import { obrigatorio, quantidadeValida } from '../../validators/corte-validators';
import { CampoComponent } from '../campo-component/campo-component';

@Component({
  selector: 'app-item-formulario-component',
  imports: [ReactiveFormsModule, CampoComponent, Entrada],
  templateUrl: './item-formulario-component.html',
  styleUrl: './item-formulario-component.scss',
})
export class ItemFormularioComponent implements OnInit {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly fb = inject(NonNullableFormBuilder);

  readonly item = input<ItemDaFila>();
  readonly salvando = input(false);
  readonly salvar = output<DadosDoItem>();
  readonly fechar = output<void>();

  protected readonly formulario = this.fb.group({
    nomeModelo: ['', obrigatorio('Informe o nome do modelo')],
    quantidade: this.fb.control<number | null>(null, quantidadeValida),
    observacao: [''],
    prioridade: [false],
  });
  protected readonly campos = this.formulario.controls;

  ngOnInit(): void {
    const item = this.item();
    if (item) this.formulario.patchValue({ ...item, observacao: item.observacao ?? '' });
    this.focarModelo();
  }

  limpar(): void {
    this.formulario.reset();
    this.focarModelo();
  }

  protected enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      focarPrimeiroErro(this.elemento);
      return;
    }
    this.salvar.emit(this.formulario.getRawValue() as DadosDoItem);
  }

  private focarModelo(): void {
    setTimeout(() => this.elemento.nativeElement.querySelector<HTMLInputElement>('input')?.focus());
  }
}
