import { Component, computed, ElementRef, inject, input, output, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Entrada } from '../../directives/entrada';
import { Pessoa } from '../../interfaces/pessoa/Pessoa';
import { obrigatorio } from '../../validators/corte-validators';
import { CampoComponent } from '../campo-component/campo-component';

const AVATARES = ['🐵', '🦊', '🐼', '🐰', '🐱', '🐶', '🦁', '🐨', '🐯'];

@Component({
  selector: 'app-pessoa-component',
  imports: [ReactiveFormsModule, CampoComponent, Entrada],
  templateUrl: './pessoa-component.html',
  styleUrl: './pessoa-component.scss',
})
export class PessoaComponent {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly pessoa = input.required<Pessoa>();
  readonly inativa = input(false);
  readonly ocupado = input(false);

  readonly renomear = output<string>();
  readonly inativar = output<void>();
  readonly reativar = output<void>();

  protected readonly editando = signal(false);
  protected readonly nome = new FormControl('', {
    nonNullable: true,
    validators: obrigatorio('Informe o nome'),
  });
  protected readonly formulario = new FormGroup({ nome: this.nome });

  protected readonly avatar = computed(() => AVATARES[this.pessoa().id % AVATARES.length]);
  protected readonly resumo = computed(() => {
    const { quantidadeDeCortes: total, dataDeCadastro } = this.pessoa();
    const cortes = `${total} ${total === 1 ? 'corte' : 'cortes'}`;

    return dataDeCadastro ? `${cortes}, desde ${dataDeCadastro}` : cortes;
  });

  protected editar(): void {
    this.nome.reset(this.pessoa().nome);
    this.editando.set(true);
    setTimeout(() => this.elemento.nativeElement.querySelector('input')?.select());
  }

  protected cancelar(): void {
    this.editando.set(false);
  }

  protected salvar(): void {
    this.nome.markAsTouched();
    if (this.nome.invalid) return;

    const nome = this.nome.value.trim();
    if (nome !== this.pessoa().nome) this.renomear.emit(nome);
    this.editando.set(false);
  }
}
