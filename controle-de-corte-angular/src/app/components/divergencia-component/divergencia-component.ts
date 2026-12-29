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
import { ROTULO_STATUS } from '../../utils/corte';

@Component({
  selector: 'app-divergencia-component',
  templateUrl: './divergencia-component.html',
  styleUrl: './divergencia-component.scss',
})
export class DivergenciaComponent {
  readonly lote = input.required<string>();
  readonly cortes = input.required<CorteResponse[]>();
  readonly fechar = output<void>();

  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  protected readonly rotulos = ROTULO_STATUS;
  protected readonly menor = computed(() =>
    Math.min(...this.cortes().map(({ quantidadeTotal }) => quantidadeTotal)),
  );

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
