import { TestBed } from '@angular/core/testing';
import { corteDeTeste } from '../../testes/corte-de-teste';
import { DivergenciaComponent } from './divergencia-component';

describe('DivergenciaComponent', () => {
  it('mostra os cortes do lote e destaca a menor quantidade', () => {
    const fixture = TestBed.createComponent(DivergenciaComponent);
    fixture.componentRef.setInput('lote', '201/2026');
    fixture.componentRef.setInput('cortes', [
      corteDeTeste({ id: 1, nomeModelo: 'Casaco malha', quantidadeTotal: 380 }),
      corteDeTeste({ id: 2, nomeModelo: 'Casaco ribana', quantidadeTotal: 370 }),
    ]);
    fixture.detectChanges();

    const elemento: HTMLElement = fixture.nativeElement;
    const nomes = [...elemento.querySelectorAll('.nome')].map((nome) => nome.textContent);

    expect(elemento.querySelector('h2')?.textContent).toContain('201/2026');
    expect(nomes).toEqual(['Casaco malha', 'Casaco ribana']);
    expect(elemento.querySelector('.menor')?.textContent?.trim()).toBe('370');
  });
});
