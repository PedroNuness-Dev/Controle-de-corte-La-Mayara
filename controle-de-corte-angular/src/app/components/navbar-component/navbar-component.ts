import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationStart, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs';

interface Destino {
  rota: string;
  rotulo: string;
  icone: string;
  foraDoCelular?: boolean;
}

const DESTINOS: Destino[] = [
  { rota: '/cortes', rotulo: 'Cortes', icone: 'content_cut' },
  { rota: '/fila', rotulo: 'Fila', icone: 'format_list_numbered' },
  { rota: '/historico', rotulo: 'Histórico', icone: 'history' },
  { rota: '/relatorios', rotulo: 'Relatórios', icone: 'assessment' },
  { rota: '/configuracoes', rotulo: 'Configurações', icone: 'settings' },
  { rota: '/suporte', rotulo: 'Suporte', icone: 'support_agent', foraDoCelular: true },
];

function posicao(url: string): number {
  return DESTINOS.findIndex(({ rota }) => url.startsWith(rota));
}

@Component({
  selector: 'app-navbar-component',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar-component.html',
  styleUrl: './navbar-component.scss',
})
export class NavbarComponent {
  private readonly router = inject(Router);

  protected readonly destinos = DESTINOS;
  protected readonly paraEsquerda = toSignal(
    this.router.events.pipe(
      filter((evento) => evento instanceof NavigationStart),
      map((evento) => posicao(evento.url) < posicao(this.router.url)),
    ),
    { initialValue: false },
  );
}
