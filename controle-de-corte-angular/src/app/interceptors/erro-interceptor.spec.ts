import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AvisoService } from '../services/aviso/aviso-service';
import { erroInterceptor, semAvisoDeErro } from './erro-interceptor';

describe('erroInterceptor', () => {
  let http: HttpClient;
  let servidor: HttpTestingController;
  let avisos: AvisoService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([erroInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    servidor = TestBed.inject(HttpTestingController);
    avisos = TestBed.inject(AvisoService);
  });

  const mensagens = () => avisos.avisos().map(({ mensagem }) => mensagem);

  it('mostra a mensagem da API quando os dados são recusados', () => {
    http.get('/x').subscribe({ error: () => undefined });
    servidor
      .expectOne('/x')
      .flush({ message: 'Lote inválido' }, { status: 400, statusText: 'Bad Request' });

    expect(mensagens()).toEqual(['Lote inválido']);
  });

  it('mostra um único aviso quando várias requisições perdem a conexão', () => {
    ['/a', '/b'].forEach((url) => {
      http.get(url).subscribe({ error: () => undefined });
      servidor.expectOne(url).error(new ProgressEvent('error'));
    });

    expect(mensagens()).toEqual(['Sem conexão com o servidor. Verifique a rede e tente de novo.']);
  });

  it('não avisa quando a tela trata o próprio erro', () => {
    http.get('/x', { context: semAvisoDeErro() }).subscribe({ error: () => undefined });
    servidor.expectOne('/x').flush(null, { status: 500, statusText: 'Erro' });

    expect(mensagens()).toEqual([]);
  });
});
