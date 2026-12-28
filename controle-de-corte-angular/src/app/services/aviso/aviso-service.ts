import { Injectable, signal } from '@angular/core';

type TipoAviso = 'sucesso' | 'erro';

export interface Aviso {
  id: number;
  tipo: TipoAviso;
  mensagem: string;
}

const MAXIMO_VISIVEL = 3;
const DURACAO_MS: Record<TipoAviso, number> = { sucesso: 4000, erro: 9000 };

@Injectable({
  providedIn: 'root',
})
export class AvisoService {
  private proximoId = 0;
  private readonly lista = signal<Aviso[]>([]);

  readonly avisos = this.lista.asReadonly();

  sucesso(mensagem: string): void {
    this.mostrar('sucesso', mensagem);
  }

  erro(mensagem: string): void {
    this.mostrar('erro', mensagem);
  }

  fechar(id: number): void {
    this.lista.update((avisos) => avisos.filter((aviso) => aviso.id !== id));
  }

  private mostrar(tipo: TipoAviso, mensagem: string): void {
    const id = this.proximoId++;

    this.lista.update((avisos) =>
      [...avisos.filter((aviso) => aviso.mensagem !== mensagem), { id, tipo, mensagem }].slice(
        -MAXIMO_VISIVEL,
      ),
    );
    setTimeout(() => this.fechar(id), DURACAO_MS[tipo]);
  }
}
