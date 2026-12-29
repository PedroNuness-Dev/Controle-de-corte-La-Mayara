import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { corteDeTeste } from '../../testes/corte-de-teste';
import { NovoCorteComponent } from './novo-corte-component';

describe('NovoCorteComponent', () => {
  let fixture: ComponentFixture<NovoCorteComponent>;
  let servidor: HttpTestingController;

  const elemento = () => fixture.nativeElement as HTMLElement;
  const nomes = () => [...elemento().querySelectorAll<HTMLInputElement>('.corte input')];
  const escrever = (campo: HTMLInputElement, valor: string) => {
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
  };
  const clicar = (texto: string) => {
    [...elemento().querySelectorAll('button')]
      .find((botao) => botao.textContent?.includes(texto))!
      .click();
    fixture.detectChanges();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servidor = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(NovoCorteComponent);
    fixture.detectChanges();
  });

  it('salva vários cortes de uma vez, com a mesma quantidade e o mesmo lote', () => {
    const criados = vi.fn();
    fixture.componentInstance.criados.subscribe(criados);

    escrever(nomes()[0], 'Body Safari malha');
    escrever(elemento().querySelector<HTMLInputElement>('input[type="number"]')!, '150');
    clicar('Mais um corte');
    expect(nomes()[1].value).toBe('Body Safari malha');

    escrever(nomes()[1], 'Body Safari ribana');
    clicar('Salvar 2 cortes');

    const pedido = servidor.expectOne(({ url }) => url.endsWith('/corte/varios'));
    expect(pedido.request.body).toEqual(
      expect.objectContaining({
        cortes: ['Body Safari malha', 'Body Safari ribana'],
        quantidade: 150,
        novoLote: false,
      }),
    );
    const resposta = [corteDeTeste({ id: 1 }), corteDeTeste({ id: 2 })];
    pedido.flush(resposta);
    expect(criados).toHaveBeenCalledWith(resposta);
  });

  it('avisa em cada corte sem nome e não envia', () => {
    clicar('Mais um corte');
    clicar('Salvar 2 cortes');

    servidor.expectNone(({ url }) => url.endsWith('/corte/varios'));
    expect(elemento().querySelectorAll('.corte [role="alert"]').length).toBe(2);
  });
});
