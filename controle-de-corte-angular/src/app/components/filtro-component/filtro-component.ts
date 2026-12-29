import { Component, input, model } from '@angular/core';

export interface OpcaoDeFiltro<T extends string = string> {
  valor: T;
  rotulo: string;
  quantidade: number;
}

@Component({
  selector: 'app-filtro-component',
  templateUrl: './filtro-component.html',
  styleUrl: './filtro-component.scss',
})
export class FiltroComponent<T extends string = string> {
  readonly rotulo = input.required<string>();
  readonly opcoes = input.required<OpcaoDeFiltro<T>[]>();
  readonly selecionado = model.required<T>();
}
