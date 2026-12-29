import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';

interface Destino {
  rota: string;
  chamada: string;
}

interface Entrada {
  chamada: string;
  botao: DOMRect;
  boneca: DOMRect;
}

/** As ondas já cobriram a tela: a rota pode trocar por baixo. */
export const TEMPO_COBRIR_MS = 650;
/** A tesoura terminou de atravessar a tela. */
export const TEMPO_CORTAR_MS = 1700;

@Injectable({ providedIn: 'root' })
export class EntradaService {
  private readonly router = inject(Router);
  private readonly janela = inject(DOCUMENT).defaultView;

  private readonly entrada = signal<Entrada | null>(null);
  readonly atual = this.entrada.asReadonly();

  async entrar({ rota, chamada }: Destino, botao: Element, boneca: Element): Promise<void> {
    if (this.entrada()) return;

    if (this.janela?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      await this.router.navigateByUrl(rota);
      return;
    }

    this.entrada.set({
      chamada,
      botao: botao.getBoundingClientRect(),
      boneca: boneca.getBoundingClientRect(),
    });
    const corte = this.esperar(TEMPO_CORTAR_MS);

    try {
      await this.esperar(TEMPO_COBRIR_MS);
      await this.router.navigateByUrl(rota);
      await corte;
    } finally {
      this.entrada.set(null);
    }
  }

  private esperar(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
