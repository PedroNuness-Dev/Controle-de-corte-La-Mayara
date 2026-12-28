import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

const ATALHOS = [
  {
    rota: '/cortes',
    icone: 'content_cut',
    titulo: 'Cortes',
    texto: 'Registre um corte novo ou atualize um em andamento, do pendente ao cortado.',
  },
  {
    rota: '/historico',
    icone: 'history',
    titulo: 'Histórico',
    texto: 'Consulte os meses anteriores, com busca por nome ou lote.',
  },
  {
    rota: '/relatorios',
    icone: 'assessment',
    titulo: 'Relatórios',
    texto: 'Gere o PDF de um período, com peças, status e equipe.',
  },
] as const;

@Component({
  selector: 'app-home-component',
  imports: [RouterLink],
  templateUrl: './home-component.html',
  styleUrl: './home-component.scss',
})
export class HomeComponent {
  protected readonly atalhos = ATALHOS;
  protected readonly ano = new Date().getFullYear();
}
