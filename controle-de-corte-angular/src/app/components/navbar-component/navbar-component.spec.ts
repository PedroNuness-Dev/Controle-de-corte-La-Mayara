import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NavbarComponent } from './navbar-component';

describe('NavbarComponent', () => {
  it('mostra um link para cada tela', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();

    const links = fixture.nativeElement.querySelectorAll('nav a');
    const rotas = [...links].map((link: HTMLAnchorElement) => link.getAttribute('href'));

    expect(rotas).toEqual(['/cortes', '/historico', '/relatorios', '/configuracoes', '/suporte']);
  });
});
