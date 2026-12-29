import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { itemDaFilaDeTeste } from '../../testes/item-da-fila-de-teste';
import { FilaConcluidosComponent } from './fila-concluidos-component';

describe('FilaConcluidosComponent', () => {
  let fixture: ComponentFixture<FilaConcluidosComponent>;
  let servidor: HttpTestingController;

  const elemento = () => fixture.nativeElement as HTMLElement;
  const buscas = () => servidor.match(({ url }) => url.endsWith('/fila/concluidos'));
  const escrever = (seletor: string, valor: string) => {
    const campo = elemento().querySelector<HTMLInputElement>(seletor)!;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servidor = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(FilaConcluidosComponent);
    fixture.detectChanges();
    buscas()[0].flush([
      itemDaFilaDeTeste({ id: 1, nomeModelo: 'Pijama', loteFormatado: '506/2026' }),
      itemDaFilaDeTeste({ id: 2, nomeModelo: 'Body', loteFormatado: '505/2026' }),
    ]);
    fixture.detectChanges();
  });

  it('busca pelo modelo ou pelo lote', () => {
    escrever('app-campo-busca-component input', '505');

    expect([...elemento().querySelectorAll('h3')].map((nome) => nome.textContent)).toEqual([
      'Body',
    ]);
  });

  it('não busca com o período invertido', () => {
    escrever('input[type="date"]', '2099-01-01');

    expect(buscas().length).toBe(0);
    expect(elemento().querySelector('.periodo [role="alert"]')?.textContent).toContain('antes');
  });
});
