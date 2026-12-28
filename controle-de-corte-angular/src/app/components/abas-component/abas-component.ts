import { Component, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

export interface Aba {
  rota: string;
  rotulo: string;
}

@Component({
  selector: 'app-abas-component',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './abas-component.html',
  styleUrl: './abas-component.scss',
})
export class AbasComponent {
  readonly rotulo = input.required<string>();
  readonly abas = input.required<readonly Aba[]>();
}
