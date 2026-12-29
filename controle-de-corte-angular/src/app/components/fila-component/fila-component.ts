import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Aba, AbasComponent } from '../abas-component/abas-component';
import { CabecalhoComponent } from '../cabecalho-component/cabecalho-component';

const ABAS: Aba[] = [
  { rota: '/fila/atual', rotulo: 'Fila' },
  { rota: '/fila/concluidos', rotulo: 'Concluídos' },
];

@Component({
  selector: 'app-fila-component',
  imports: [RouterOutlet, AbasComponent, CabecalhoComponent],
  templateUrl: './fila-component.html',
  styleUrl: './fila-component.scss',
})
export class FilaComponent {
  protected readonly abas = ABAS;
}
