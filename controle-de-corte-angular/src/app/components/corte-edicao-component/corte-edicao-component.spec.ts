import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CorteUpdateRequest } from '../../interfaces/corte/CorteUpdate';
import { corteDeTeste } from '../../testes/corte-de-teste';
import { CorteEdicaoComponent } from './corte-edicao-component';

const pessoa = { id: 1, nome: 'Antônio' };

describe('CorteEdicaoComponent', () => {
  let fixture: ComponentFixture<CorteEdicaoComponent>;
  let enviados: CorteUpdateRequest[];

  function montar(corte = corteDeTeste()): void {
    fixture = TestBed.createComponent(CorteEdicaoComponent);
    fixture.componentRef.setInput('corte', corte);
    fixture.componentRef.setInput('cortadores', [{ ...pessoa, quantidadeDeCortesCortados: null }]);
    fixture.componentRef.setInput('enfestadores', []);
    enviados = [];
    fixture.componentInstance.salvar.subscribe((dados) => enviados.push(dados));
    fixture.detectChanges();
  }

  function enviar(): void {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  it('exige enfestador e data ao escolher um cortador', () => {
    montar();
    const cortador = fixture.nativeElement.querySelector('[formControlName="idCortador"]');
    cortador.selectedIndex = 1;
    cortador.dispatchEvent(new Event('change'));
    enviar();

    expect(enviados).toEqual([]);
    expect(fixture.nativeElement.querySelectorAll('[role="alert"]').length).toBe(2);
  });

  it('mantém na lista um enfestador que já foi desativado', () => {
    montar(
      corteDeTeste({
        enfestador: { id: 9, nome: 'Lúcia', quantidadeDeCortesEnfestados: null },
      }),
    );
    enviar();

    expect(enviados[0].idEnfestador).toBe(9);
    expect(fixture.nativeElement.textContent).toContain('Lúcia');
  });
});
