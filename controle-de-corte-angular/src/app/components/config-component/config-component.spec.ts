import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ConfigComponent } from './config-component';

describe('ConfigComponent', () => {
  it('separa o gerenciamento do guia de uso', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(ConfigComponent);
    fixture.detectChanges();

    const abas = [...fixture.nativeElement.querySelectorAll('nav a')];

    expect(abas.map((aba: HTMLAnchorElement) => aba.getAttribute('href'))).toEqual([
      '/configuracoes/gerenciar',
      '/configuracoes/guia',
    ]);
  });
});
