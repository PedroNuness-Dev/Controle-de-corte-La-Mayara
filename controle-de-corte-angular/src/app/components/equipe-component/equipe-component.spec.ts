import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfirmacaoService } from '../../services/confirmacao/confirmacao-service';
import { EquipeComponent } from './equipe-component';

const dados = { nome: 'Marcos', quantidadeDeCortes: 1, dataDeCadastro: '01/02/2026' };

describe('EquipeComponent', () => {
  let fixture: ComponentFixture<EquipeComponent>;
  let servidor: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(EquipeComponent);
    fixture.componentRef.setInput('titulo', 'Enfestadores');
    fixture.componentRef.setInput('funcao', 'enfestador');
    fixture.detectChanges();

    servidor = TestBed.inject(HttpTestingController);
    servidor
      .expectOne(({ url }) => url.endsWith('/enfestador/ativos/overview'))
      .flush([{ idEnfestador: 7, isAtivo: true, ...dados }]);
    servidor.expectOne(({ url }) => url.endsWith('/enfestador/inativos/overview')).flush([]);
    fixture.detectChanges();
  });

  it('não cadastra sem nome', () => {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(servidor.match(({ method }) => method === 'POST').length).toBe(0);
    expect(fixture.nativeElement.textContent).toContain('Informe o nome');
  });

  it('inativa a pessoa certa depois de confirmar', async () => {
    fixture.nativeElement.querySelector('[aria-label="Inativar Marcos"]').click();
    TestBed.inject(ConfirmacaoService).responder(true);
    await fixture.whenStable();

    servidor.expectOne(({ url }) => url.endsWith('/enfestador/desativar/7'));
  });
});
