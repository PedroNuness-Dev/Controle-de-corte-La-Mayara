import { Component, ElementRef, inject, input, OnInit } from '@angular/core';
import { FormArray, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Entrada } from '../../directives/entrada';
import { controleDoNome } from '../../utils/formulario';
import { CampoComponent } from '../campo-component/campo-component';

@Component({
  selector: 'app-nomes-dos-cortes-component',
  imports: [ReactiveFormsModule, CampoComponent, Entrada],
  templateUrl: './nomes-dos-cortes-component.html',
  styleUrl: './nomes-dos-cortes-component.scss',
})
export class NomesDosCortesComponent implements OnInit {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly cortes = input.required<FormArray<FormControl<string>>>();
  readonly modelo = input('');

  ngOnInit(): void {
    this.focar(0);
  }

  protected adicionar(): void {
    const { value: nomes, length: total } = this.cortes();
    const nome = this.modelo() || nomes[total - 1].trim();
    const ultimaPalavra = nome.lastIndexOf(' ') + 1;

    if (this.modelo() || !ultimaPalavra) {
      this.cortes().push(controleDoNome(nome && `${nome} `));
      this.focar(total);
    } else {
      this.cortes().push(controleDoNome(nome));
      this.focar(total, ultimaPalavra);
    }
  }

  protected remover(indice: number): void {
    this.cortes().removeAt(indice);
    this.focar(Math.max(indice - 1, 0));
  }

  private focar(indice: number, inicioDaSelecao?: number): void {
    setTimeout(() => {
      const campo = this.elemento.nativeElement.querySelectorAll<HTMLInputElement>('input')[indice];
      campo?.focus();
      campo?.setSelectionRange(inicioDaSelecao ?? campo.value.length, campo.value.length);
    });
  }
}
