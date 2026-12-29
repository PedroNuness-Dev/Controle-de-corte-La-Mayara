import { Component, inject } from '@angular/core';
import { EntradaService } from '../../services/entrada/entrada-service';

const ATALHOS = [
  {
    rota: '/cortes',
    icone: 'content_cut',
    titulo: 'Cortes',
    chamada: 'Separando os cortes do mês',
    texto: 'Registre um corte novo ou atualize um em andamento, do pendente ao cortado.',
  },
  {
    rota: '/fila',
    icone: 'format_list_numbered',
    titulo: 'Próximos cortes',
    chamada: 'Abrindo a fila de modelos',
    texto: 'Veja os modelos que a gerente pediu e a ordem para cadastrar.',
  },
  {
    rota: '/historico',
    icone: 'history',
    titulo: 'Histórico',
    chamada: 'Abrindo os meses anteriores',
    texto: 'Consulte os meses anteriores, com busca por nome ou lote.',
  },
  {
    rota: '/relatorios',
    icone: 'assessment',
    titulo: 'Relatórios',
    chamada: 'Preparando os relatórios',
    texto: 'Gere o PDF de um período, com peças, status e equipe.',
  },
] as const;

type Atalho = (typeof ATALHOS)[number];

@Component({
  selector: 'app-home-component',
  templateUrl: './home-component.html',
  styleUrl: './home-component.scss',
})
export class HomeComponent {
  private readonly entradaService = inject(EntradaService);

  protected readonly entrada = this.entradaService.atual;
  protected readonly atalhos = ATALHOS;
  protected readonly ano = new Date().getFullYear();

  protected abrir(evento: MouseEvent, { rota, chamada }: Atalho, boneca: HTMLElement): void {
    const emOutraAba = evento.ctrlKey || evento.metaKey || evento.shiftKey;
    if (emOutraAba) return;

    evento.preventDefault();
    this.entradaService.entrar({ rota, chamada }, evento.currentTarget as Element, boneca);
  }
}
