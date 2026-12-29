import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NovosCortes } from '../../interfaces/corte/NovosCortes';
import { itemDaFilaDeTeste } from '../../testes/item-da-fila-de-teste';
import { CadastroDaFilaComponent } from './cadastro-da-fila-component';

describe('CadastroDaFilaComponent', () => {
  let fixture: ComponentFixture<CadastroDaFilaComponent>;
  let salvos: NovosCortes[];

  const elemento = () => fixture.nativeElement as HTMLElement;
  const cortes = () => [...elemento().querySelectorAll<HTMLInputElement>('.corte input')];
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
    fixture = TestBed.createComponent(CadastroDaFilaComponent);
    fixture.componentRef.setInput(
      'item',
      itemDaFilaDeTeste({ nomeModelo: 'Body', quantidade: 600 }),
    );
    salvos = [];
    fixture.componentInstance.salvar.subscribe((dados) => salvos.push(dados));
    fixture.detectChanges();
  });

  it('já vem com o pedido da gerente e um novo lote', () => {
    escrever(cortes()[0], 'Body malha');
    clicar('Cadastrar 1 corte');

    expect(salvos).toEqual([
      expect.objectContaining({ cortes: ['Body malha'], quantidade: 600, novoLote: true }),
    ]);
  });

  it('cadastra vários cortes no mesmo lote', () => {
    escrever(cortes()[0], 'Body malha');
    clicar('Mais um corte');
    expect(cortes()[1].value).toBe('Body ');
    escrever(cortes()[1], 'Body ribana');
    clicar('Cadastrar 2 cortes');

    expect(salvos[0].cortes).toEqual(['Body malha', 'Body ribana']);
  });

  it('não cadastra com um corte sem nome', () => {
    clicar('Mais um corte');
    escrever(cortes()[1], ' ');
    clicar('Cadastrar 2 cortes');

    expect(salvos).toEqual([]);
    expect(elemento().querySelectorAll('[role="alert"]').length).toBe(1);

    elemento().querySelector<HTMLButtonElement>('[aria-label="Remover o corte 2"]')!.click();
    fixture.detectChanges();
    clicar('Cadastrar 1 corte');
    expect(salvos.length).toBe(1);
  });
});
