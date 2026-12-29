import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CampoComponent } from '../components/campo-component/campo-component';
import { obrigatorio } from '../validators/corte-validators';
import { Entrada } from './entrada';

@Component({
  imports: [ReactiveFormsModule, CampoComponent, Entrada],
  template: `
    <form [formGroup]="formulario" (ngSubmit)="formulario.markAllAsTouched()">
      <app-campo-component rotulo="Modelo" [controle]="formulario.controls.modelo">
        <input type="text" class="entrada" formControlName="modelo" />
      </app-campo-component>
      <app-campo-component rotulo="Tipo" [grupo]="true" [controle]="formulario.controls.tipo">
        <input type="radio" value="a" formControlName="tipo" />
      </app-campo-component>
      <button type="submit">Salvar</button>
    </form>
  `,
})
class FormularioDeTeste {
  readonly formulario = new FormGroup({
    modelo: new FormControl('', obrigatorio('Informe o modelo')),
    tipo: new FormControl('', obrigatorio('Escolha o tipo')),
  });
}

describe('Entrada', () => {
  let fixture: ComponentFixture<FormularioDeTeste>;

  const elemento = () => fixture.nativeElement as HTMLElement;
  const erros = () => elemento().querySelectorAll('[role="alert"]').length;
  const sairDosCampos = () => {
    elemento()
      .querySelectorAll('input')
      .forEach((campo) => campo.dispatchEvent(new Event('blur')));
    fixture.changeDetectorRef.markForCheck();
    fixture.detectChanges();
  };

  beforeEach(() => {
    fixture = TestBed.createComponent(FormularioDeTeste);
    fixture.detectChanges();
  });

  it('não mostra erro ao entrar e sair do campo', () => {
    sairDosCampos();

    expect(erros()).toBe(0);
    expect(elemento().querySelector('[aria-invalid]')).toBeNull();
  });

  it('mostra os erros ao enviar e volta a esconder quando o formulário é limpo', () => {
    elemento().querySelector('button')!.click();
    fixture.detectChanges();
    expect(erros()).toBe(2);

    fixture.componentInstance.formulario.reset();
    sairDosCampos();
    expect(erros()).toBe(0);
  });
});
