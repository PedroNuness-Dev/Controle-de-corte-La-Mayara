import { Routes } from '@angular/router';
import { HomeComponent } from './components/home-component/home-component';
import { MainLayoutComponent } from './components/main-layout-component/main-layout-component';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    component: HomeComponent,
  },
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      {
        path: 'cortes',
        pathMatch: 'full',
        redirectTo: 'cortes/Geral',
      },
      {
        path: 'cortes/:tipo',
        loadComponent: () =>
          import('./components/content-component/content-component').then(
            (m) => m.ContentComponent,
          ),
      },
      {
        path: 'fila',
        loadComponent: () =>
          import('./components/fila-component/fila-component').then((m) => m.FilaComponent),
        children: [
          {
            path: '',
            pathMatch: 'full',
            redirectTo: 'atual',
          },
          {
            path: 'atual',
            loadComponent: () =>
              import('./components/fila-atual-component/fila-atual-component').then(
                (m) => m.FilaAtualComponent,
              ),
          },
          {
            path: 'concluidos',
            loadComponent: () =>
              import('./components/fila-concluidos-component/fila-concluidos-component').then(
                (m) => m.FilaConcluidosComponent,
              ),
          },
        ],
      },
      {
        path: 'historico',
        loadComponent: () =>
          import('./components/historico-component/historico-component').then(
            (m) => m.HistoricoComponent,
          ),
      },
      {
        path: 'configuracoes',
        loadComponent: () =>
          import('./components/config-component/config-component').then((m) => m.ConfigComponent),
        children: [
          {
            path: '',
            pathMatch: 'full',
            redirectTo: 'gerenciar',
          },
          {
            path: 'gerenciar',
            loadComponent: () =>
              import('./components/gerenciar-component/gerenciar-component').then(
                (m) => m.GerenciarComponent,
              ),
          },
          {
            path: 'guia',
            loadComponent: () =>
              import('./components/guia-component/guia-component').then((m) => m.GuiaComponent),
          },
        ],
      },
      {
        path: 'suporte',
        loadComponent: () =>
          import('./components/suporte-component/suporte-component').then(
            (m) => m.SuporteComponent,
          ),
      },
      {
        path: 'nota',
        loadComponent: () =>
          import('./components/nota-component/nota-component').then((m) => m.NotaComponent),
      },
      {
        path: 'relatorios',
        loadComponent: () =>
          import('./components/relatorio-component/relatorio-component').then(
            (m) => m.RelatorioComponent,
          ),
      },
    ],
  },
  {
    path: '**',
    redirectTo: '',
  },
];
