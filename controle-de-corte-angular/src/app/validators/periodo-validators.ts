import { validar } from './corte-validators';

export const naoAntesDe = (campo: string, mensagem: string) =>
  validar(({ parent, value }) => {
    const inicio = parent?.get(campo)?.value;
    return !!inicio && !!value && value < inicio;
  }, mensagem);
