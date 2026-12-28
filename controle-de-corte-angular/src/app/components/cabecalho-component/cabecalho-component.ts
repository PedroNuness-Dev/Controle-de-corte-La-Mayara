import { Component, input } from '@angular/core';

@Component({
  selector: 'app-cabecalho-component',
  imports: [],
  templateUrl: './cabecalho-component.html',
  styleUrl: './cabecalho-component.scss',
})
export class CabecalhoComponent {
  readonly titulo = input.required<string>();
}
