import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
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

  function visualizar() {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
    return servidor.match(({ url }) => url.endsWith('/relatorio/cortes/pdf'));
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
});
