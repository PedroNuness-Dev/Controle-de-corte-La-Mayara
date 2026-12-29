import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CorteDaFila, ItemDaFila } from '../../interfaces/fila/ItemDaFila';
import { ConfirmacaoService } from '../../services/confirmacao/confirmacao-service';
import { itemDaFilaDeTeste } from '../../testes/item-da-fila-de-teste';
import { FilaAtualComponent } from './fila-atual-component';

describe('FilaAtualComponent', () => {
  let fixture: ComponentFixture<FilaAtualComponent>;
  let servidor: HttpTestingController;

  const corte = (id: number, dados: Partial<CorteDaFila> = {}): CorteDaFila => ({
    id,
    nomeModelo: `Pijama ${id}`,
    status: 'PENDENTE',
    enfestador: null,
    cortador: null,
    dataDeCorte: null,
    ...dados,
  });
  const pijama = itemDaFilaDeTeste({
    id: 1,
    nomeModelo: 'Pijama',
    status: 'CADASTRADO',
    loteFormatado: '506/2026',
    cortes: [
      corte(1, { status: 'CORTADO', cortador: 'Irã', dataDeCorte: '28/12/2026' }),
      corte(2, { status: 'ENFESTADO', enfestador: 'Rodolfo' }),
      corte(3),
    ],
  });
  const semLote = itemDaFilaDeTeste({ id: 2, nomeModelo: 'Body', status: 'CADASTRADO' });

  const elemento = () => fixture.nativeElement as HTMLElement;
  const emCorte = () => elemento().querySelector('app-fila-em-corte-component')!;
  const responder = (caminho: string, itens: ItemDaFila[]) => {
    servidor.expectOne(({ method, url }) => method === 'GET' && url.endsWith(caminho)).flush(itens);
    fixture.detectChanges();
  };
  const devolverParaFila = (indice: number) => {
    emCorte().querySelectorAll<HTMLElement>('.abrir-menu')[indice].click();
    fixture.detectChanges();
    emCorte().querySelectorAll<HTMLElement>('.menu button')[1].click();
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servidor = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(FilaAtualComponent);
    fixture.detectChanges();
    responder('/fila', [itemDaFilaDeTeste({ id: 3, nomeModelo: 'Vestido' })]);
    responder('/fila/em-corte', [pijama, semLote]);
  });

  it('mostra a fila e o andamento na mesma tela', () => {
    const [primeiro, segundo] = emCorte().querySelectorAll('article');

    expect(elemento().querySelector('app-fila-aguardando-component')?.textContent).toContain(
      'Vestido',
    );
    expect(primeiro.textContent).toContain('1 de 3 cortes cortados');
    expect(
      [...primeiro.querySelectorAll('details li span')].map((corte) => corte.textContent),
    ).toEqual(['Cortado por Irã em 28/12/2026', 'Enfestado por Rodolfo', 'Pendente']);
    expect(segundo.textContent).toContain('Informar o lote');
  });

  it('atualiza as duas partes quando um modelo volta para a fila', async () => {
    devolverParaFila(1);
    await Promise.resolve();
    servidor.expectOne(({ url }) => url.endsWith('/fila/2/voltar')).flush(semLote);
    fixture.detectChanges();

    responder('/fila/em-corte', [pijama]);
    responder('/fila', [semLote]);
    expect(emCorte().querySelectorAll('article').length).toBe(1);
  });

  it('pergunta antes de devolver um modelo com cortes cadastrados', async () => {
    const confirmacao = TestBed.inject(ConfirmacaoService);
    devolverParaFila(0);

    expect(confirmacao.pedido()?.mensagem).toContain('506/2026');
    servidor.expectNone(({ url }) => url.endsWith('/voltar'));

    confirmacao.responder(true);
    await new Promise((resolver) => setTimeout(resolver));
    servidor.expectOne(({ url }) => url.endsWith('/fila/1/voltar'));
  });
});
