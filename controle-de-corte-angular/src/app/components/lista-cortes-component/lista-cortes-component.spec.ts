import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmacaoService } from '../../services/confirmacao/confirmacao-service';
import { DivergenciaService } from '../../services/divergencia/divergencia-service';
import { corteDeTeste } from '../../testes/corte-de-teste';
import { ListaCortesComponent } from './lista-cortes-component';

describe('ListaCortesComponent', () => {
  let fixture: ComponentFixture<ListaCortesComponent>;
  let servidor: HttpTestingController;
  let confirmacao: ConfirmacaoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(ListaCortesComponent);
    fixture.componentRef.setInput('cortes', [
      corteDeTeste({ id: 1 }),
      corteDeTeste({ id: 2, nomeModelo: 'Body' }),
    ]);
    fixture.detectChanges();
    servidor = TestBed.inject(HttpTestingController);
    confirmacao = TestBed.inject(ConfirmacaoService);
  });

  function clicar(seletor: string): void {
    fixture.nativeElement.querySelector(seletor).click();
    fixture.detectChanges();
  }

  const excluirPrimeiro = () => {
    clicar('.abrir-menu');
    clicar('.menu .excluir');
  };

  const exclusoes = () => servidor.match(({ method }) => method === 'DELETE');

  it('abre a edição somente no card escolhido', () => {
    clicar('.abrir-menu');
    clicar('.menu button');

    expect(fixture.nativeElement.querySelectorAll('app-corte-edicao-component').length).toBe(1);
  });

  it('não exclui sem confirmação', async () => {
    excluirPrimeiro();
    confirmacao.responder(false);
    await fixture.whenStable();

    expect(exclusoes().length).toBe(0);
  });

  it('exclui depois de confirmar', async () => {
    excluirPrimeiro();
    confirmacao.responder(true);
    await fixture.whenStable();

    const [exclusao] = exclusoes();
    expect(exclusao.request.url).toContain('/corte/1');
  });

  describe('lote com quantidades diferentes', () => {
    const cards = () => fixture.nativeElement.querySelectorAll('app-corte-card-component');

    beforeEach(() => {
      const malha = corteDeTeste({ id: 1, loteFormatado: '201/2026', quantidadeTotal: 380 });
      const ribana = corteDeTeste({ id: 9, loteFormatado: '201/2026', quantidadeTotal: 370 });
      fixture.componentRef.setInput('cortes', [malha, corteDeTeste({ id: 2 })]);
      TestBed.inject(DivergenciaService).atualizar();
      servidor
        .expectOne(({ url }) => url.endsWith('/quantidades-diferentes'))
        .flush([malha, ribana]);
      fixture.detectChanges();
    });

    it('sinaliza só o card do lote e abre todos os cortes dele', () => {
      expect(fixture.nativeElement.querySelectorAll('.alerta').length).toBe(1);

      clicar('.alerta');
      expect(fixture.nativeElement.querySelectorAll('dialog li').length).toBe(2);
    });

    it('agrupa por lote na conferência e volta para todos', () => {
      clicar('.visoes button:last-child');
      expect(cards().length).toBe(0);
      expect(fixture.nativeElement.querySelectorAll('section').length).toBe(1);
      expect(fixture.nativeElement.querySelectorAll('section li').length).toBe(2);

      clicar('.visoes button:first-child');
      expect(cards().length).toBe(2);
    });

    it('volta para todos os cortes ao trocar de filtro', () => {
      clicar('.visoes button:last-child');
      fixture.componentRef.setInput('filtro', 'Cortados');
      fixture.detectChanges();

      expect(cards().length).toBe(2);
    });
  });

  describe('último lote registrado', () => {
    const ultimo = () => fixture.nativeElement.querySelector('.ultimo');
    const nomes = (dentro: ParentNode) =>
      [...dentro.querySelectorAll('h3')].map(({ textContent }) => textContent);

    beforeEach(() => {
      fixture.componentRef.setInput('destacarUltimoLote', true);
      fixture.componentRef.setInput('cortes', [
        corteDeTeste({ id: 5, nomeModelo: 'Body ribana', loteFormatado: '64/2026' }),
        corteDeTeste({ id: 1, nomeModelo: 'Pijama', loteFormatado: '62/2026' }),
        corteDeTeste({ id: 4, nomeModelo: 'Body malha', loteFormatado: '64/2026' }),
        corteDeTeste({ id: 9, loteFormatado: '65/2026', corteStatus: 'CANCELADO' }),
      ]);
      fixture.detectChanges();
    });

    afterEach(() => localStorage.clear());

    it('junta os cortes do lote mais recente, sem contar os cancelados', () => {
      expect(ultimo().querySelector('h2').textContent).toContain('64/2026');
      expect(nomes(ultimo())).toEqual(['Body malha', 'Body ribana']);
      expect(nomes(fixture.nativeElement).length).toBe(4);
    });

    it('mantém no quadro o corte cancelado do mesmo lote', () => {
      fixture.componentRef.setInput('cortes', [
        corteDeTeste({ id: 4, nomeModelo: 'Body malha', loteFormatado: '64/2026' }),
        corteDeTeste({ id: 5, loteFormatado: '64/2026', corteStatus: 'CANCELADO' }),
      ]);
      fixture.detectChanges();

      expect(nomes(ultimo()).length).toBe(2);
    });

    it('devolve os cortes para a lista ao minimizar e lembra a escolha', () => {
      clicar('.minimizar');
      expect(nomes(ultimo())).toEqual([]);
      expect(nomes(fixture.nativeElement)[0]).toBe('Body ribana');

      const outra = TestBed.createComponent(ListaCortesComponent);
      outra.componentRef.setInput('destacarUltimoLote', true);
      outra.componentRef.setInput('cortes', [corteDeTeste()]);
      outra.detectChanges();
      expect(outra.nativeElement.querySelectorAll('.ultimo h3').length).toBe(0);
    });
  });

  describe('agrupado por lote', () => {
    const lotes = () =>
      [...fixture.nativeElement.querySelectorAll('section h2')].map(({ textContent }) =>
        textContent.trim(),
      );

    beforeEach(() => {
      fixture.componentRef.setInput('cortes', [
        corteDeTeste({ id: 1, loteFormatado: '9/2026' }),
        corteDeTeste({ id: 2, loteFormatado: '300/2025' }),
        corteDeTeste({ id: 3, loteFormatado: '10/2026' }),
        corteDeTeste({ id: 4, loteFormatado: '9/2026' }),
      ]);
      fixture.detectChanges();
    });

    afterEach(() => localStorage.clear());

    it('começa desagrupado e ordena do lote mais novo para o mais antigo', () => {
      expect(lotes()).toEqual([]);

      clicar('.chave input');
      expect(lotes()).toEqual(['Lote 10/2026', 'Lote 9/2026', 'Lote 300/2025']);
      expect(fixture.nativeElement.querySelectorAll('app-corte-card-component').length).toBe(4);
    });

    it('lembra a escolha na próxima vez', () => {
      clicar('.chave input');

      const outra = TestBed.createComponent(ListaCortesComponent);
      outra.componentRef.setInput('cortes', [corteDeTeste()]);
      outra.detectChanges();
      expect(outra.nativeElement.querySelectorAll('section').length).toBe(1);
    });

    it('mantém as opções de cada corte', () => {
      clicar('.chave input');
      clicar('section .abrir-menu');
      clicar('section .menu button');

      expect(fixture.nativeElement.querySelectorAll('app-corte-edicao-component').length).toBe(1);
    });
  });
});
