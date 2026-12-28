import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-estado-lista-component',
  imports: [],
  templateUrl: './estado-lista-component.html',
  styleUrl: './estado-lista-component.scss',
})
export class EstadoListaComponent {
  readonly assunto = input('cortes');
  readonly carregando = input(false);
  readonly erro = input(false);
  readonly mensagem = input('');

  readonly tentarDeNovo = output<void>();
}
