import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { corteDeTeste } from '../../testes/corte-de-teste';
import { NovoCorteComponent } from '../novo-corte-component/novo-corte-component';
import { ContentComponent } from './content-component';

describe('ContentComponent', () => {
  let fixture: ComponentFixture<ContentComponent>;
  let servidor: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(ContentComponent);
    fixture.detectChanges();
    servidor = TestBed.inject(HttpTestingController);
  });

  function responderCortes(cortes = [corteDeTeste()]): void {
    servidor.expectOne(({ url }) => url.includes('/corte/buscar/mes')).flush(cortes);
    fixture.detectChanges();
  }

  const nomes = () =>
    [...fixture.nativeElement.querySelectorAll('h3')].map(({ textContent }) => textContent);

  it('mostra os cortes recém-criados juntos no último lote, sem repetir na lista', () => {
    const novos = [
      corteDeTeste({ id: 2, nomeModelo: 'Vestido malha', loteFormatado: '63/2026' }),
      corteDeTeste({ id: 3, nomeModelo: 'Vestido forro', loteFormatado: '63/2026' }),
    ];
    responderCortes();

    fixture.nativeElement.querySelector('.botao-primario').click();
    fixture.detectChanges();
    fixture.debugElement
      .query(By.directive(NovoCorteComponent))
      .componentInstance.criados.emit(novos);
    fixture.detectChanges();
    responderCortes([corteDeTeste(), ...novos]);

    expect(nomes()).toEqual(['Vestido malha', 'Vestido forro', 'Macacão Plush']);
    expect(fixture.nativeElement.querySelector('.ultimo h2').textContent).toContain('63/2026');
    expect(fixture.nativeElement.querySelectorAll('.ultimo h3').length).toBe(2);
  });

  it('oferece nova tentativa quando a lista não carrega', () => {
    servidor
      .expectOne(({ url }) => url.includes('/corte/buscar/mes'))
      .error(new ProgressEvent('error'));
    fixture.detectChanges();

    fixture.nativeElement.querySelector('app-estado-lista-component button').click();
    responderCortes();

    expect(nomes()).toEqual(['Macacão Plush']);
  });
});
