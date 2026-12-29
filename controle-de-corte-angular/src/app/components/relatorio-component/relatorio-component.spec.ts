import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmacaoService } from '../../services/confirmacao/confirmacao-service';
import { RelatorioComponent } from './relatorio-component';

describe('RelatorioComponent', () => {
  let fixture: ComponentFixture<RelatorioComponent>;
  let servidor: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(RelatorioComponent);
    fixture.detectChanges();
    servidor = TestBed.inject(HttpTestingController);
  });

  function preencher(campo: string, data: string): void {
    const entrada = fixture.nativeElement.querySelector(`[formControlName="${campo}"]`);
    entrada.value = data;
    entrada.dispatchEvent(new Event('input'));
  }

  const marcar = (seletor: string) => {
    fixture.nativeElement.querySelector(seletor).click();
    fixture.detectChanges();
  };

  function visualizar() {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    return servidor.match(({ url }) => url.endsWith('/pdf'));
  }

  it('não gera o relatório com o período invertido', () => {
    preencher('dataInicial', '2026-12-10');
    preencher('dataFinal', '2026-12-01');

    expect(visualizar().length).toBe(0);
    expect(fixture.nativeElement.querySelectorAll('[role="alert"]').length).toBe(1);
  });

  it('envia o período escolhido', () => {
    preencher('dataInicial', '2026-11-01');
    preencher('dataFinal', '2026-11-30');

    const [{ request }] = visualizar();
    expect(request.params.get('dataInicial')).toBe('2026-11-01');
    expect(request.params.get('dataFinal')).toBe('2026-11-30');
  });

  it('avisa antes de listar os lotes de mais de 3 meses', async () => {
    preencher('dataInicial', '2026-01-01');
    preencher('dataFinal', '2026-12-31');
    marcar('[formControlName="listarLotes"]');

    expect(visualizar().length).toBe(0);

    TestBed.inject(ConfirmacaoService).responder(true);
    await fixture.whenStable();

    const [{ request }] = servidor.match(({ url }) => url.endsWith('/relatorio/cortes/pdf'));
    expect(request.params.get('listarLotes')).toBe('true');
  });

  it('exige uma pessoa e envia as que foram marcadas', () => {
    marcar('.opcoes .opcao:nth-child(2) input');
    servidor
      .expectOne(({ url }) => url.endsWith('/cortador/ativos/overview'))
      .flush([
        { idCortador: 7, nome: 'Irã', quantidadeDeCortes: 1, isAtivo: true, dataDeCadastro: '' },
      ]);
    servidor.expectOne(({ url }) => url.endsWith('/cortador/inativos/overview')).flush([]);
    fixture.detectChanges();

    expect(visualizar().length).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('Marque pelo menos uma pessoa');

    marcar('app-selecao-pessoas-component input');
    const [{ request }] = visualizar();

    expect(request.url).toContain('/relatorio/pessoas/pdf');
    expect(request.params.get('cortadores')).toBe('7');
  });
});
