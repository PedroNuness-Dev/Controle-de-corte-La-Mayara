import { Component, inject, input, model, OnInit, signal } from '@angular/core';
import { finalize, forkJoin } from 'rxjs';
import { Funcao, Pessoa } from '../../interfaces/pessoa/Pessoa';
import { PessoaService } from '../../services/pessoa/pessoa-service';
import { EstadoListaComponent } from '../estado-lista-component/estado-lista-component';

interface OpcaoDePessoa extends Pessoa {
  inativa: boolean;
}

@Component({
  selector: 'app-selecao-pessoas-component',
  imports: [EstadoListaComponent],
  templateUrl: './selecao-pessoas-component.html',
  styleUrl: './selecao-pessoas-component.scss',
})
export class SelecaoPessoasComponent implements OnInit {
  private readonly pessoaService = inject(PessoaService);

  readonly titulo = input.required<string>();
  readonly funcao = input.required<Funcao>();
  readonly selecionados = model<number[]>([]);

  protected readonly pessoas = signal<OpcaoDePessoa[]>([]);
  protected readonly carregando = signal(true);
  protected readonly falhou = signal(false);

  ngOnInit(): void {
    this.carregar();
  }

  protected carregar(): void {
    const operacoes = this.pessoaService.para(this.funcao());

    this.carregando.set(true);
    this.falhou.set(false);

    forkJoin([operacoes.buscarAtivos(), operacoes.buscarInativos()])
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: ([ativos, inativos]) =>
          this.pessoas.set([
            ...ativos.map((pessoa) => ({ ...pessoa, inativa: false })),
            ...inativos.map((pessoa) => ({ ...pessoa, inativa: true })),
          ]),
        error: () => this.falhou.set(true),
      });
  }

  protected todosSelecionados(): boolean {
    return this.selecionados().length === this.pessoas().length;
  }

  protected alternar(id: number): void {
    this.selecionados.update((ids) =>
      ids.includes(id) ? ids.filter((outro) => outro !== id) : [...ids, id],
    );
  }

  protected alternarTodos(): void {
    this.selecionados.set(this.todosSelecionados() ? [] : this.pessoas().map(({ id }) => id));
  }
}
