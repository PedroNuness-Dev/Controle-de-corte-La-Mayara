import { DOCUMENT, inject, Signal, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  catchError,
  distinctUntilChanged,
  EMPTY,
  exhaustMap,
  filter,
  fromEvent,
  map,
  Observable,
  startWith,
  Subject,
  switchMap,
  takeUntil,
  timeout,
  timer,
} from 'rxjs';

const INTERVALO = 5_000;
const LIMITE_DE_ESPERA = 10_000;

interface OpcoesDeSincronizacao<T> {
  buscar: () => Observable<T>;
  receber: (dados: T) => void;
  pausada: () => boolean;
}

export interface Sincronizacao {
  semConexao: Signal<boolean>;
  descartarBusca: () => void;
}

export function sincronizar<T>({
  buscar,
  receber,
  pausada,
}: OpcoesDeSincronizacao<T>): Sincronizacao {
  const documento = inject(DOCUMENT);
  const semConexao = signal(false);
  const descarte = new Subject<void>();

  const buscarSemAvisar = () =>
    buscar().pipe(
      timeout(LIMITE_DE_ESPERA),
      takeUntil(descarte),
      catchError(() => {
        semConexao.set(true);
        return EMPTY;
      }),
    );

  fromEvent(documento, 'visibilitychange')
    .pipe(
      startWith(null),
      map(() => !documento.hidden),
      distinctUntilChanged(),
      switchMap((visivel, mudancas) =>
        visivel ? timer(mudancas ? 0 : INTERVALO, INTERVALO) : EMPTY,
      ),
      filter(() => !pausada()),
      exhaustMap(buscarSemAvisar),
      takeUntilDestroyed(),
    )
    .subscribe((dados) => {
      semConexao.set(false);
      if (!pausada()) receber(dados);
    });

  return { semConexao: semConexao.asReadonly(), descartarBusca: () => descarte.next() };
}
