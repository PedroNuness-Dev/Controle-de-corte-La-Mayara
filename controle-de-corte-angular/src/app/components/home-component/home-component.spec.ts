import { TestBed } from '@angular/core/testing';
import { EntradaService } from '../../services/entrada/entrada-service';
import { HomeComponent } from './home-component';

describe('HomeComponent', () => {
  const entrar = vi.fn();

  function criar() {
    TestBed.configureTestingModule({
      providers: [{ provide: EntradaService, useValue: { atual: () => null, entrar } }],
    });
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(() => entrar.mockReset());

  it.each(['/cortes', '/fila', '/historico', '/relatorios'])(
    'o atalho %s abre com a animação',
    (rota) => {
      const atalho = criar().querySelector<HTMLElement>(`nav a[href="${rota}"]`)!;
      atalho.click();

      expect(entrar).toHaveBeenCalledTimes(1);
      expect(entrar.mock.calls[0][0].rota).toBe(rota);
      expect(entrar.mock.calls[0][1]).toBe(atalho);
    },
  );

  it('o botão principal abre os cortes', () => {
    criar().querySelector<HTMLElement>('.entrar')!.click();

    expect(entrar.mock.calls[0][0].rota).toBe('/cortes');
  });

  it('com Ctrl, deixa o navegador abrir em outra aba', () => {
    const atalho = criar().querySelector('nav a')!;
    const clique = new MouseEvent('click', { ctrlKey: true, cancelable: true });
    atalho.addEventListener('click', (evento) => evento.preventDefault(), { once: true });
    atalho.dispatchEvent(clique);

    expect(entrar).not.toHaveBeenCalled();
  });
});
