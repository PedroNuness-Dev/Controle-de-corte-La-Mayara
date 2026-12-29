import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { EntradaService } from '../../services/entrada/entrada-service';
import { EntradaComponent } from './entrada-component';

describe('EntradaComponent', () => {
  const atual = signal<unknown>(null);

  function criar() {
    TestBed.configureTestingModule({
      providers: [{ provide: EntradaService, useValue: { atual } }],
    });
    const fixture = TestBed.createComponent(EntradaComponent);
    fixture.detectChanges();
    return fixture;
  }

  afterEach(() => {
    atual.set(null);
    vi.useRealTimers();
  });

  it('não ocupa a tela fora da animação', () => {
    expect(criar().nativeElement.querySelector('.cena')).toBeNull();
  });

  it.each([
    [8, 'Bom dia!'],
    [14, 'Boa tarde!'],
    [20, 'Boa noite!'],
    [2, 'Boa noite!'],
  ])('às %i horas cumprimenta com %s', (hora, saudacao) => {
    vi.useFakeTimers({ now: new Date(2026, 11, 28, hora), toFake: ['Date'] });
    atual.set({ chamada: '', botao: new DOMRect(), boneca: new DOMRect() });

    expect(criar().nativeElement.querySelector('strong').textContent).toBe(saudacao);
  });
});
