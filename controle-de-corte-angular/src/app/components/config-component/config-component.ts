import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { Aba, AbasComponent } from '../abas-component/abas-component';
import { CabecalhoComponent } from '../cabecalho-component/cabecalho-component';

const ABAS: Aba[] = [
  { rota: '/configuracoes/gerenciar', rotulo: 'Gerenciar' },
  { rota: '/configuracoes/guia', rotulo: 'Guia de uso' },
];

@Component({
  selector: 'app-config-component',
  imports: [RouterLink, RouterOutlet, AbasComponent, CabecalhoComponent],
  templateUrl: './config-component.html',
  styleUrl: './config-component.scss',
})
export class ConfigComponent {
  protected readonly abas = ABAS;
}
