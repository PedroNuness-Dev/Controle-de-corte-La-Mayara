import {
  HttpContext,
  HttpContextToken,
  HttpErrorResponse,
  HttpInterceptorFn,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AvisoService } from '../services/aviso/aviso-service';

const SEM_AVISO_DE_ERRO = new HttpContextToken<boolean>(() => false);

/** Para telas que já mostram o próprio erro e não precisam do aviso global. */
export const semAvisoDeErro = () => new HttpContext().set(SEM_AVISO_DE_ERRO, true);

export const erroInterceptor: HttpInterceptorFn = (req, next) => {
  const avisos = inject(AvisoService);

  return next(req).pipe(
    catchError((erro: HttpErrorResponse) => {
      if (!req.context.get(SEM_AVISO_DE_ERRO)) {
        avisos.erro(mensagemDeErro(erro));
      }
      return throwError(() => erro);
    }),
  );
};

function mensagemDeErro({ status, error }: HttpErrorResponse): string {
  if (status === 0) {
    return 'Sem conexão com o servidor. Verifique a rede e tente de novo.';
  }
  if (status === 404) {
    return 'Registro não encontrado. Atualize a página e tente de novo.';
  }
  if (status === 400) {
    return error?.errors?.[0] ?? error?.message ?? 'Os dados enviados não foram aceitos.';
  }
  return 'O servidor não conseguiu concluir a operação. Tente de novo em instantes.';
}
