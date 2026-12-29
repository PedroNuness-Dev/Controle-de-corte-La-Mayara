import {
  afterRenderEffect,
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

export interface OpcaoDeMenu<T extends string = string> {
  id: T;
  rotulo: string;
  icone: string;
  perigo?: boolean;
}

@Component({
  selector: 'app-menu-component',
  templateUrl: './menu-component.html',
  styleUrl: './menu-component.scss',
  host: {
    '(document:click)': 'fecharAoClicarFora($event)',
    '(document:keydown.escape)': 'aberto.set(false)',
  },
})
export class MenuComponent<T extends string = string> {
  private readonly elemento = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly rotulo = input.required<string>();
  readonly opcoes = input.required<OpcaoDeMenu<T>[]>();
  readonly escolher = output<T>();

  readonly aberto = signal(false);
  private readonly menu = viewChild<ElementRef<HTMLElement>>('menu');

  constructor() {
    afterRenderEffect(() => this.menu()?.nativeElement.scrollIntoView?.({ block: 'nearest' }));
  }

  protected selecionar(id: T): void {
    this.aberto.set(false);
    this.escolher.emit(id);
  }

  protected fecharAoClicarFora(evento: Event): void {
    if (!this.elemento.nativeElement.contains(evento.target as Node)) this.aberto.set(false);
  }
}
