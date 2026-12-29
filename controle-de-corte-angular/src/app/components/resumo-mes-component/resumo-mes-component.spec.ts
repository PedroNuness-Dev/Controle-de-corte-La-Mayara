import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ResumoMesComponent } from './resumo-mes-component';

describe('ResumoMesComponent', () => {
  it('leva cada número para o filtro dele', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ResumoMesComponent);
    fixture.componentRef.setInput('mes', 'dezembro');
    fixture.detectChanges();

    const links: HTMLAnchorElement[] = [...fixture.nativeElement.querySelectorAll('a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/cortes/Geral',
      '/cortes/Pendentes',
      '/cortes/Enfestados',
      '/cortes/Cortados',
      '/cortes/Cancelados',
    ]);
  });
});
