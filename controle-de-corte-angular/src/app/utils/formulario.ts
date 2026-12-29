import { ElementRef } from '@angular/core';
import { FormControl } from '@angular/forms';
import { obrigatorio } from '../validators/corte-validators';

export function controleDoNome(nome = ''): FormControl<string> {
  return new FormControl(nome, {
    nonNullable: true,
    validators: obrigatorio('Informe o nome do modelo'),
  });
}

export function focarPrimeiroErro(formulario: ElementRef<HTMLElement>): void {
  setTimeout(() =>
    formulario.nativeElement
      .querySelector('app-campo-component [role="alert"]')
      ?.closest('app-campo-component')
      ?.querySelector<HTMLElement>('input, select, textarea')
      ?.focus(),
  );
}
