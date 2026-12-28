import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { CortadorOverview } from '../../interfaces/cortador/CortadorOverview';
import { EnfestadorOverview } from '../../interfaces/enfestador/EnfestadorOverview';
import { Funcao, Pessoa } from '../../interfaces/pessoa/Pessoa';
import { CortadorService } from '../cortador/cortador-service';
import { EnfestadorService } from '../enfestador/enfestador-service';

interface OperacoesDePessoa {
  buscarAtivos(): Observable<Pessoa[]>;
  buscarInativos(): Observable<Pessoa[]>;
  cadastrar(nome: string): Observable<unknown>;
  renomear(id: number, nome: string): Observable<unknown>;
  inativar(id: number): Observable<unknown>;
  reativar(id: number): Observable<unknown>;
}

const deCortadores = map((cortadores: CortadorOverview[]) =>
  cortadores.map(({ idCortador, ...dados }): Pessoa => ({ id: idCortador, ...dados })),
);

const deEnfestadores = map((enfestadores: EnfestadorOverview[]) =>
  enfestadores.map(({ idEnfestador, ...dados }): Pessoa => ({ id: idEnfestador, ...dados })),
);

/** Dá a cortadores e enfestadores a mesma interface, sobre os serviços de cada um. */
@Injectable({
  providedIn: 'root',
})
export class PessoaService {
  private readonly cortadores = inject(CortadorService);
  private readonly enfestadores = inject(EnfestadorService);

  private readonly operacoes: Record<Funcao, OperacoesDePessoa> = {
    cortador: {
      buscarAtivos: () => this.cortadores.buscarDetalhesCortadores().pipe(deCortadores),
      buscarInativos: () => this.cortadores.buscarDetalhesCortadoresInativos().pipe(deCortadores),
      cadastrar: (nome) => this.cortadores.cadastrarCortador({ nome }),
      renomear: (id, nome) => this.cortadores.atualizarCortador(id, { nome }),
      inativar: (id) => this.cortadores.deletarCortador(id),
      reativar: (id) => this.cortadores.ativarCortador(id),
    },
    enfestador: {
      buscarAtivos: () => this.enfestadores.buscarDetalhesEnfestadores().pipe(deEnfestadores),
      buscarInativos: () =>
        this.enfestadores.buscarDetalhesEnfestadoresInativos().pipe(deEnfestadores),
      cadastrar: (nome) => this.enfestadores.cadastrarEnfestador({ nome }),
      renomear: (id, nome) => this.enfestadores.atualizarEnfestador(id, { nome }),
      inativar: (id) => this.enfestadores.deletarEnfestador(id),
      reativar: (id) => this.enfestadores.ativarEnfestador(id),
    },
  };

  para(funcao: Funcao): OperacoesDePessoa {
    return this.operacoes[funcao];
  }
}
