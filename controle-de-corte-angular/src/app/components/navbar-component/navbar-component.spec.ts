import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { NavbarComponent } from './navbar-component';

@Component({ template: '' })
class TelaVazia {}

describe('NavbarComponent', () => {
  function criar() {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: '**', component: TelaVazia }])],
    });
    const fixture = TestBed.createComponent(NavbarComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('mostra um link para cada tela', () => {
    const links = criar().nativeElement.querySelectorAll('nav a');
    const rotas = [...links].map((link: HTMLAnchorElement) => link.getAttribute('href'));

    expect(rotas).toEqual([
      '/cortes',
      '/fila',
      '/historico',
      '/relatorios',
      '/configuracoes',
      '/suporte',
    ]);
  });

  it('sabe para que lado o item ativo vai', async () => {
    const fixture = criar();
    const router = TestBed.inject(Router);
    const nav: HTMLElement = fixture.nativeElement.querySelector('nav');

    await router.navigateByUrl('/suporte');
    await router.navigateByUrl('/cortes/Geral');
    fixture.detectChanges();
    expect(nav.classList).toContain('para-esquerda');

    await router.navigateByUrl('/relatorios');
    fixture.detectChanges();
    expect(nav.classList).not.toContain('para-esquerda');
  });
});
