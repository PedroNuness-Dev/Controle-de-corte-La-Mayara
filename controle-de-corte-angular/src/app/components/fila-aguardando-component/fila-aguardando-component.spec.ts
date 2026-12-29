import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { itemDaFilaDeTeste } from '../../testes/item-da-fila-de-teste';
import { FilaAguardandoComponent } from './fila-aguardando-component';

describe('FilaAguardandoComponent', () => {
  let fixture: ComponentFixture<FilaAguardandoComponent>;
  let servidor: HttpTestingController;

  const ursinho = itemDaFilaDeTeste({ id: 1, nomeModelo: 'Conjunto Ursinho' });
  const floral = itemDaFilaDeTeste({ id: 2, nomeModelo: 'Vestido Floral', prioridade: true });
  const safari = itemDaFilaDeTeste({ id: 3, nomeModelo: 'Pijama Safari' });

  const elemento = () => fixture.nativeElement as HTMLElement;
  const nomes = () => [...elemento().querySelectorAll('h3')].map((nome) => nome.textContent);
  const responderFila = (fila = [ursinho, floral, safari]) => {
    servidor.expectOne(({ method, url }) => method === 'GET' && url.endsWith('/fila')).flush(fila);
    fixture.detectChanges();
  };
  const clicar = (texto: string, dentro: ParentNode = elemento()) => {
    [...dentro.querySelectorAll('button')]
      .find((botao) => botao.textContent?.includes(texto))!
      .click();
    fixture.detectChanges();
  };
  const linha = (indice: number) => elemento().querySelectorAll('li')[indice];
  const abrirJaCadastrado = () => {
    linha(0).querySelector<HTMLElement>('.abrir-menu')!.click();
    fixture.detectChanges();
    clicar('Já cadastrei', linha(0));
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    servidor = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(FilaAguardandoComponent);
    fixture.detectChanges();
    responderFila();
  });

  it('mostra a fila na ordem da API', () => {
    expect(nomes()).toEqual(['Conjunto Ursinho', 'Vestido Floral', 'Pijama Safari']);
  });

  it('mantém o número da posição ao filtrar e não deixa mudar a ordem', () => {
    clicar('Prioridade', elemento().querySelector('app-filtro-component')!);

    expect(nomes()).toEqual(['Vestido Floral']);
    expect(elemento().querySelector('.posicao')?.textContent).toBe('2');

    elemento().querySelector<HTMLElement>('li .abrir-menu')!.click();
    fixture.detectChanges();
    expect(elemento().querySelector('.menu')?.textContent).not.toContain('Subir');
  });

  it('envia a nova ordem ao mover para o topo', () => {
    linha(2).querySelector<HTMLElement>('.abrir-menu')!.click();
    fixture.detectChanges();
    clicar('Mover para o topo', linha(2));

    const pedido = servidor.expectOne(({ url }) => url.endsWith('/fila/ordem'));
    expect(pedido.request.body).toEqual({ ids: [3, 1, 2] });
  });

  it('mostra a nova ordem na hora e volta atrás se o servidor recusar', () => {
    linha(0).querySelector<HTMLElement>('.abrir-menu')!.click();
    fixture.detectChanges();
    clicar('Descer', linha(0));
    expect(nomes()).toEqual(['Vestido Floral', 'Conjunto Ursinho', 'Pijama Safari']);

    servidor
      .expectOne(({ url }) => url.endsWith('/fila/ordem'))
      .flush(null, { status: 500, statusText: 'Erro' });
    fixture.detectChanges();
    expect(nomes()).toEqual(['Conjunto Ursinho', 'Vestido Floral', 'Pijama Safari']);
  });

  it('pergunta o lote antes de marcar como cadastrado', () => {
    abrirJaCadastrado();
    servidor
      .expectOne(({ url }) => url.endsWith('/lotes-recentes'))
      .flush([
        { loteFormatado: '507/2026', cortes: ['Body malha'] },
        { loteFormatado: '506/2026', cortes: ['Conjunto ursinho malha'] },
      ]);
    fixture.detectChanges();
    clicar('Confirmar lote');

    const pedido = servidor.expectOne(({ url }) => url.endsWith('/fila/1/cadastrar'));
    expect(pedido.request.body).toEqual({ loteFormatado: '506/2026' });
  });

  it('cadastra os cortes na própria fila', () => {
    clicar('Cadastrar', linha(0));
    clicar('Cadastrar 1 corte');

    const pedido = servidor.expectOne(({ url }) => url.endsWith('/fila/1/cortes'));
    expect(pedido.request.body).toEqual(
      expect.objectContaining({ cortes: ['Conjunto Ursinho'], novoLote: true }),
    );
    pedido.flush(itemDaFilaDeTeste({ id: 1, loteFormatado: '506/2026' }));
    responderFila([floral, safari]);

    expect(elemento().querySelector('app-cadastro-da-fila-component')).toBeNull();
    expect(nomes()).toEqual(['Vestido Floral', 'Pijama Safari']);
  });

  it('fecha o cadastro quando o modelo sai da fila em outra tela', () => {
    clicar('Cadastrar', linha(0));
    clicar('Cadastrar 1 corte');
    servidor
      .expectOne(({ url }) => url.endsWith('/fila/1/cortes'))
      .flush(null, { status: 400, statusText: 'Bad Request' });
    responderFila([floral, safari]);

    expect(nomes()).toEqual(['Vestido Floral', 'Pijama Safari']);
    clicar('Cadastrar', linha(0));
    expect(elemento().querySelectorAll('app-cadastro-da-fila-component').length).toBe(1);
  });

  it('deixa informar o lote depois', () => {
    abrirJaCadastrado();
    servidor.expectOne(({ url }) => url.endsWith('/lotes-recentes')).flush([]);
    fixture.detectChanges();
    clicar('Informar depois');

    const pedido = servidor.expectOne(({ url }) => url.endsWith('/fila/1/cadastrar'));
    expect(pedido.request.body).toEqual({ loteFormatado: null });
  });

  it('mantém o formulário aberto e limpo para adicionar vários', () => {
    clicar('Adicionar modelo');
    const [modelo, quantidade] = elemento().querySelectorAll<HTMLInputElement>('.novo input');
    modelo.value = 'Body Estrelas';
    modelo.dispatchEvent(new Event('input'));
    quantidade.value = '150';
    quantidade.dispatchEvent(new Event('input'));
    clicar('Adicionar à fila');

    const pedido = servidor.expectOne(({ method }) => method === 'POST');
    expect(pedido.request.body).toEqual({
      nomeModelo: 'Body Estrelas',
      quantidade: 150,
      observacao: '',
      prioridade: false,
    });
    pedido.flush(itemDaFilaDeTeste());
    responderFila();

    expect(elemento().querySelector<HTMLInputElement>('.novo input')?.value).toBe('');
  });

  it('não envia o modelo sem nome e quantidade', () => {
    clicar('Adicionar modelo');
    clicar('Adicionar à fila');

    servidor.expectNone(({ method }) => method === 'POST');
    expect(elemento().querySelectorAll('.novo [role="alert"]').length).toBe(2);
  });
});
