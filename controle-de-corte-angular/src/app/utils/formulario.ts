import { ElementRef } from '@angular/core';

export function focarPrimeiroErro(formulario: ElementRef<HTMLElement>): void {
  setTimeout(() =>
    formulario.nativeElement
      .querySelector('app-campo-component [role="alert"]')
      ?.closest('app-campo-component')
      ?.querySelector<HTMLElement>('input, select, textarea')
      ?.focus(),
  );
}
