import { TestBed } from '@angular/core/testing';
import { of, Subject, throwError } from 'rxjs';
import { Sincronizacao, sincronizar } from './sincronizacao';

describe('sincronizar', () => {
  let recebidos: string[];
  let pausada: boolean;
  const buscar = vi.fn();

  const iniciar = (): Sincronizacao =>
    TestBed.runInInjectionContext(() =>
      sincronizar<string>({
        buscar,
        receber: (dados) => recebidos.push(dados),
        pausada: () => pausada,
      }),
    );
  const mudarVisibilidade = (escondida: boolean) => {
    vi.spyOn(document, 'hidden', 'get').mockReturnValue(escondida);
    document.dispatchEvent(new Event('visibilitychange'));
  };

  beforeEach(() => {
    vi.useFakeTimers();
    recebidos = [];
    pausada = false;
    buscar.mockReset().mockReturnValue(of('fila'));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('busca a cada 5 segundos e para com a aba escondida', () => {
    iniciar();
    vi.advanceTimersByTime(10_000);
    expect(buscar).toHaveBeenCalledTimes(2);

    mudarVisibilidade(true);
    vi.advanceTimersByTime(60_000);
    expect(buscar).toHaveBeenCalledTimes(2);

    mudarVisibilidade(false);
    vi.advanceTimersByTime(0);
    expect(buscar).toHaveBeenCalledTimes(3);
  });

  it('não busca nem troca a lista enquanto está pausada', () => {
    const resposta = new Subject<string>();
    buscar.mockReturnValue(resposta);
    iniciar();
    vi.advanceTimersByTime(5_000);

    pausada = true;
    resposta.next('atrasada');
    resposta.complete();
    vi.advanceTimersByTime(20_000);

    expect(buscar).toHaveBeenCalledTimes(1);
    expect(recebidos).toEqual([]);
  });

  it('descarta a busca que começou antes de uma alteração', () => {
    const resposta = new Subject<string>();
    buscar.mockReturnValue(resposta);
    const { descartarBusca } = iniciar();
    vi.advanceTimersByTime(5_000);

    descartarBusca();
    resposta.next('antiga');

    expect(recebidos).toEqual([]);
  });

  it('avisa quando fica sem conexão e se recupera sozinha', () => {
    buscar.mockReturnValueOnce(throwError(() => new Error()));
    const { semConexao } = iniciar();

    vi.advanceTimersByTime(5_000);
    expect(semConexao()).toBe(true);

    vi.advanceTimersByTime(5_000);
    expect(semConexao()).toBe(false);
    expect(recebidos).toEqual(['fila']);
  });
});
