import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { OpcoesDeLoteComponent } from './opcoes-de-lote-component';

describe('OpcoesDeLoteComponent', () => {
  const abrir = (daFila: boolean, novoNaFila = '') => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(OpcoesDeLoteComponent);
    fixture.componentRef.setInput('controle', new FormControl(true, { nonNullable: true }));
    fixture.componentRef.setInput('daFila', daFila);
    fixture.detectChanges();

    const servidor = TestBed.inject(HttpTestingController);
    const responder = (caminho: string, numero_lote: string) =>
      servidor.expectOne(({ url }) => url.endsWith(caminho)).flush({ id: 1, numero_lote });
    responder('/lote/buscar', '505/2026');
    if (daFila) responder('/fila/novo-lote', novoNaFila);
    fixture.detectChanges();

    return [...(fixture.nativeElement as HTMLElement).querySelectorAll('.opcao')].map((opcao) =>
      opcao.textContent?.trim().replace(/\s+/g, ' '),
    );
  };

  it('mostra o lote atual e o próximo', () => {
    expect(abrir(false)).toEqual(['Lote atual 505/2026', 'Novo lote 506/2026']);
  });

  it('na fila, mostra o novo lote informado pelo servidor', () => {
    expect(abrir(true, '506/2026')).toEqual(['Lote atual 505/2026', 'Novo lote 506/2026']);
  });

  it('na fila, oferece só um lote quando o atual ainda não tem cortes', () => {
    expect(abrir(true, '505/2026')).toEqual(['Novo lote 505/2026']);
  });
});
