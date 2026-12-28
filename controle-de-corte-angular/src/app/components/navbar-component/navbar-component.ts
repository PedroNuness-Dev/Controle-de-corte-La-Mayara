import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

const DESTINOS = [
  { rota: '/cortes', rotulo: 'Cortes', icone: 'content_cut' },
  { rota: '/historico', rotulo: 'Histórico', icone: 'history' },
  { rota: '/relatorios', rotulo: 'Relatórios', icone: 'assessment' },
  { rota: '/configuracoes', rotulo: 'Configurações', icone: 'settings' },
  { rota: '/suporte', rotulo: 'Suporte', icone: 'support_agent' },
] as const;

@Component({
  selector: 'app-navbar-component',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar-component.html',
  styleUrl: './navbar-component.scss',
})
export class NavbarComponent {
  protected readonly destinos = DESTINOS;
}
