import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  input,
  output,
  viewChild,
} from '@angular/core';
import { CorteResponse } from '../../interfaces/corte/CorteResponse';
import { menorQuantidade } from '../../utils/corte';
import { CortesDoLoteComponent } from '../cortes-do-lote-component/cortes-do-lote-component';

@Component({
  selector: 'app-divergencia-component',
  imports: [CortesDoLoteComponent],
  templateUrl: './divergencia-component.html',
  styleUrl: './divergencia-component.scss',
})
export class DivergenciaComponent {
  readonly lote = input.required<string>();
  readonly cortes = input.required<CorteResponse[]>();
  readonly fechar = output<void>();

  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  protected readonly menor = computed(() => menorQuantidade(this.cortes()));

  constructor() {
    afterRenderEffect(() => {
      const dialogo = this.dialogo().nativeElement;
      if (!dialogo.open) dialogo.showModal?.();
    });
  }

  protected fecharAoClicarFora(evento: MouseEvent): void {
    if (evento.target === this.dialogo().nativeElement) this.fechar.emit();
  }
}
