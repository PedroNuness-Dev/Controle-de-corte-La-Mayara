import { Component, computed, inject, input, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { finalize, forkJoin, Observable } from 'rxjs';
import { Entrada } from '../../directives/entrada';
import { Funcao, Pessoa } from '../../interfaces/pessoa/Pessoa';
import { AvisoService } from '../../services/aviso/aviso-service';
import { ConfirmacaoService } from '../../services/confirmacao/confirmacao-service';
import { PessoaService } from '../../services/pessoa/pessoa-service';
import { obrigatorio } from '../../validators/corte-validators';
import { CampoComponent } from '../campo-component/campo-component';
import { EstadoListaComponent } from '../estado-lista-component/estado-lista-component';
import { PessoaComponent } from '../pessoa-component/pessoa-component';

@Component({
  selector: 'app-equipe-component',
  imports: [ReactiveFormsModule, CampoComponent, Entrada, EstadoListaComponent, PessoaComponent],
  templateUrl: './equipe-component.html',
  styleUrl: './equipe-component.scss',
})
export class EquipeComponent implements OnInit {
  private readonly pessoaService = inject(PessoaService);
  private readonly confirmacaoService = inject(ConfirmacaoService);
  private readonly avisoService = inject(AvisoService);

  readonly titulo = input.required<string>();
  readonly funcao = input.required<Funcao>();

  private readonly operacoes = computed(() => this.pessoaService.para(this.funcao()));

  protected readonly ativos = signal<Pessoa[]>([]);
  protected readonly inativos = signal<Pessoa[]>([]);
  protected readonly carregando = signal(true);
  protected readonly falhou = signal(false);
  protected readonly ocupado = signal(false);

  protected readonly novoNome = new FormControl('', {
    nonNullable: true,
    validators: obrigatorio('Informe o nome'),
  });
  protected readonly formulario = new FormGroup({ nome: this.novoNome });

  ngOnInit(): void {
    this.carregar();
  }

  protected carregar(): void {
    this.carregando.set(true);
    this.falhou.set(false);

    forkJoin([this.operacoes().buscarAtivos(), this.operacoes().buscarInativos()])
      .pipe(finalize(() => this.carregando.set(false)))
      .subscribe({
        next: ([ativos, inativos]) => {
          this.ativos.set(ativos);
          this.inativos.set(inativos);
        },
        error: () => this.falhou.set(true),
      });
  }

  protected cadastrar(): void {
    this.novoNome.markAsTouched();
    if (this.novoNome.invalid) return;

    const nome = this.novoNome.value.trim();
    this.executar(this.operacoes().cadastrar(nome), `${nome} foi cadastrado.`, () =>
      this.novoNome.reset(),
    );
  }

  protected renomear(pessoa: Pessoa, nome: string): void {
    this.executar(this.operacoes().renomear(pessoa.id, nome), 'Nome salvo.');
  }

  protected reativar({ id, nome }: Pessoa): void {
    this.executar(this.operacoes().reativar(id), `${nome} foi reativado.`);
  }

  protected async inativar({ id, nome }: Pessoa): Promise<void> {
    const confirmado = await this.confirmacaoService.confirmar({
      titulo: `Inativar ${nome}?`,
      mensagem:
        'O nome deixa de aparecer ao editar um corte. Os cortes já registrados não mudam, e você pode reativar quando quiser.',
      acao: 'Inativar',
    });

    if (confirmado) this.executar(this.operacoes().inativar(id), `${nome} foi inativado.`);
  }

  private executar(operacao: Observable<unknown>, mensagem: string, aoConcluir?: () => void): void {
    if (this.ocupado()) return;

    this.ocupado.set(true);
    operacao.pipe(finalize(() => this.ocupado.set(false))).subscribe({
      next: () => {
        aoConcluir?.();
        this.avisoService.sucesso(mensagem);
        this.carregar();
      },
      error: () => undefined,
    });
  }
}
