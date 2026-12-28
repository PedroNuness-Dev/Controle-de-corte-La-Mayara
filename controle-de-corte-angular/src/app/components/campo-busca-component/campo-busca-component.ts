import { Component, input, model, output } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-campo-busca-component',
  imports: [FormsModule],
  templateUrl: './campo-busca-component.html',
  styleUrl: './campo-busca-component.scss',
})
export class CampoBuscaComponent {
  readonly termo = model('');
  readonly rotulo = input.required<string>();
  readonly confirmaComEnter = input(false);

  readonly confirmar = output<void>();

  protected limpar(campo: HTMLInputElement): void {
    this.termo.set('');
    this.confirmar.emit();
    campo.focus();
  }
}
