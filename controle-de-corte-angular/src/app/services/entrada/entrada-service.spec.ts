import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { EntradaService, TEMPO_COBRIR_MS, TEMPO_CORTAR_MS } from './entrada-service';

describe('EntradaService', () => {
  const navigateByUrl = vi.fn();
  const elemento = document.createElement('div');
  const destino = { rota: '/cortes', chamada: 'Separando os cortes do mês' };
  let service: EntradaService;

  beforeEach(() => {
    vi.useFakeTimers();
    navigateByUrl.mockReset().mockResolvedValue(true);
    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: { navigateByUrl } }],
    });
    service = TestBed.inject(EntradaService);
  });

  afterEach(() => vi.useRealTimers());

  it('só troca de tela depois de cobrir a anterior', async () => {
    service.entrar(destino, elemento, elemento);

    await vi.advanceTimersByTimeAsync(TEMPO_COBRIR_MS - 1);
    expect(navigateByUrl).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(1);
    expect(navigateByUrl).toHaveBeenCalledWith('/cortes');
  });

  it('termina quando a tesoura acaba o corte', async () => {
    service.entrar(destino, elemento, elemento);

    await vi.advanceTimersByTimeAsync(TEMPO_CORTAR_MS - 1);
    expect(service.atual()).not.toBeNull();

    await vi.advanceTimersByTimeAsync(1);
    expect(service.atual()).toBeNull();
  });

  it('não prende a tela se a navegação falhar', async () => {
    navigateByUrl.mockRejectedValue(new Error('falhou'));
    const entrada = service.entrar(destino, elemento, elemento).catch(() => undefined);

    await vi.advanceTimersByTimeAsync(TEMPO_COBRIR_MS);
    await entrada;

    expect(service.atual()).toBeNull();
  });

  it('ignora um segundo clique durante a animação', async () => {
    service.entrar(destino, elemento, elemento);
    service.entrar(destino, elemento, elemento);

    await vi.advanceTimersByTimeAsync(TEMPO_CORTAR_MS);
    expect(navigateByUrl).toHaveBeenCalledTimes(1);
  });
});
