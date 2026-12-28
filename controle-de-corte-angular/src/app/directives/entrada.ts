import { Directive, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '.entrada[formControlName]',
  host: {
    '[attr.aria-invalid]': 'controle.touched && controle.invalid ? true : null',
  },
})
export class Entrada {
  protected readonly controle = inject(NgControl);
}
