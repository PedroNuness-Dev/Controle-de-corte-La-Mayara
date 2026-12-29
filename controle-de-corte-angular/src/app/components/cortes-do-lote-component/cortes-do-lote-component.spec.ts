import { TestBed } from '@angular/core/testing';
import { corteDeTeste } from '../../testes/corte-de-teste';
import { CortesDoLoteComponent } from './cortes-do-lote-component';

describe('CortesDoLoteComponent', () => {
  function criar(editavel: boolean) {
    const fixture = TestBed.createComponent(CortesDoLoteComponent);
    fixture.componentRef.setInput('editavel', editavel);
    fixture.componentRef.setInput('cortes', [
      corteDeTeste({ id: 1, nomeModelo: 'Casaco malha', quantidadeTotal: 380 }),
      corteDeTeste({ id: 2, nomeModelo: 'Casaco ribana', quantidadeTotal: 370 }),
    ]);
    fixture.detectChanges();
    return fixture;
  }

  it('destaca a menor quantidade', () => {
    const elemento: HTMLElement = criar(false).nativeElement;

    expect(elemento.querySelectorAll('li').length).toBe(2);
    expect(elemento.querySelector('.menor')?.textContent?.trim()).toBe('370');
    expect(elemento.querySelector('button')).toBeNull();
  });

  it('avisa qual corte será editado', () => {
    const fixture = criar(true);
    const editados: number[] = [];
    fixture.componentInstance.editar.subscribe((id) => editados.push(id));

    fixture.nativeElement.querySelectorAll('button')[1].click();
    expect(editados).toEqual([2]);
  });
});
