import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export const validar =
  (invalido: (controle: AbstractControl) => boolean, mensagem: string): ValidatorFn =>
  (controle): ValidationErrors | null =>
    invalido(controle) ? { mensagem } : null;

const vazio = (valor: unknown) => valor === null || String(valor).trim() === '';

export const obrigatorio = (mensagem: string) => validar(({ value }) => vazio(value), mensagem);

export const quantidadeValida = validar(
  ({ value }) => !Number.isInteger(value) || value <= 0,
  'Informe um número maior que zero',
);

export const loteValido: ValidatorFn = (controle) =>
  obrigatorio('Informe o lote')(controle) ??
  validar(({ value }) => !/^[0-9/]+$/.test(value), 'Use apenas números e "/"')(controle) ??
  validar(({ value }) => !value.includes('/'), 'Inclua a barra, por exemplo 12/2026')(controle);

export const obrigatorioComCortador = (mensagem: string) =>
  validar(
    (controle) => controle.parent?.get('idCortador')?.value != null && vazio(controle.value),
    mensagem,
  );
