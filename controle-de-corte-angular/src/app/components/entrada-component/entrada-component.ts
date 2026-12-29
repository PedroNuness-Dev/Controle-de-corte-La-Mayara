import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { EntradaService } from '../../services/entrada/entrada-service';

@Component({
  selector: 'app-entrada-component',
  templateUrl: './entrada-component.html',
  styleUrl: './entrada-component.scss',
})
export class EntradaComponent {
  protected readonly entrada = inject(EntradaService).atual;
  private readonly boneca = viewChild<ElementRef<HTMLImageElement>>('boneca');

  protected readonly origem = computed(() => {
    const botao = this.entrada()?.botao;
    if (!botao) return null;
    return `${botao.left + botao.width / 2}px ${botao.top + botao.height / 2}px`;
  });

  /** Largura fixa, para a cena não se mexer quando a barra de rolagem aparece por baixo. */
  protected readonly largura = computed(() => (this.entrada() ? window.innerWidth : null));

  protected readonly saudacao = computed(() => {
    this.entrada();
    const hora = new Date().getHours();
    if (hora < 5 || hora >= 18) return 'Boa noite!';
    return hora < 12 ? 'Bom dia!' : 'Boa tarde!';
  });

  constructor() {
    afterRenderEffect(() => {
      const boneca = this.boneca()?.nativeElement;
      const partida = this.entrada()?.boneca;
      if (boneca && partida) this.voar(boneca, partida);
    });
  }

  /** Parte de onde a boneca estava na página inicial e vai até o centro da tela. */
  private voar(boneca: HTMLElement, partida: DOMRect): void {
    const chegada = boneca.getBoundingClientRect();
    if (!partida.width || !chegada.width || !boneca.animate) return;

    const x = partida.left - chegada.left;
    const y = partida.top - chegada.top;
    const escala = partida.width / chegada.width;

    boneca.animate(
      [{ transform: `translate(${x}px, ${y}px) scale(${escala})` }, { transform: 'none' }],
      { duration: 850, easing: 'cubic-bezier(0.5, 0, 0.2, 1.15)' },
    );
  }
}
