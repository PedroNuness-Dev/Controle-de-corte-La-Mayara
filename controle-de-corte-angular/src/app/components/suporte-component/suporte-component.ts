import { Component, ElementRef, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { Entrada } from '../../directives/entrada';
import { AvisoService } from '../../services/aviso/aviso-service';
import { SuporteService } from '../../services/suporte/suporte-service';
import { focarPrimeiroErro } from '../../utils/formulario';
import { obrigatorio } from '../../validators/corte-validators';
import { CabecalhoComponent } from '../cabecalho-component/cabecalho-component';
import { CampoComponent } from '../campo-component/campo-component';

const ASSUNTOS = [
  'Erro no sistema',
  'Sistema lento',
  'Cadastro ou atualização de dados',
  'Erro ao cadastrar, atualizar ou deletar corte',
  'Sugestão de melhoria',
  'Dúvida sobre utilização',
  'Outro',
] as const;

const PRIORIDADES = [
  { valor: 'BAIXA', rotulo: 'Baixa' },
  { valor: 'MEDIA', rotulo: 'Média' },
  { valor: 'ALTA', rotulo: 'Alta' },
  { valor: 'URGENTE', rotulo: 'Urgente' },
] as const;

@Component({
  selector: 'app-suporte-component',
  imports: [ReactiveFormsModule, CabecalhoComponent, CampoComponent, Entrada],
  templateUrl: './suporte-component.html',
  styleUrl: './suporte-component.scss',
})
export class SuporteComponent {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly suporteService = inject(SuporteService);
  private readonly avisoService = inject(AvisoService);

  protected readonly assuntos = ASSUNTOS;
  protected readonly prioridades = PRIORIDADES;
  protected readonly enviando = signal(false);

  protected readonly formulario = this.fb.group({
    titulo: ['', obrigatorio('Selecione o assunto')],
    prioridade: ['', obrigatorio('Selecione a prioridade')],
    texto: ['', obrigatorio('Descreva o que está acontecendo')],
  });

  protected readonly campos = this.formulario.controls;

  protected enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      focarPrimeiroErro(this.elemento);
      return;
    }

    this.enviando.set(true);
    this.suporteService
      .mandarEmail(this.formulario.getRawValue())
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: () => {
          this.formulario.reset();
          this.avisoService.sucesso('Mensagem enviada. Em breve você recebe um retorno.');
        },
        error: () =>
          this.avisoService.erro(
            'A mensagem não foi enviada. Verifique a internet e tente de novo.',
          ),
      });
  }
}
