import { AfterContentInit, Directive, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[formControlName], [formControl]',
  host: {
    '[attr.aria-invalid]': 'controle.touched && controle.invalid ? true : null',
  },
})
export class Entrada implements AfterContentInit {
  protected readonly controle = inject(NgControl);

  ngAfterContentInit(): void {
    this.mostrarErroSomenteAoEnviar();
  }

  private mostrarErroSomenteAoEnviar(): void {
    this.controle.valueAccessor?.registerOnTouched(() => undefined);
  }
}
