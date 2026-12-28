import { NgTemplateOutlet } from '@angular/common';
import { Component, input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-campo-component',
  imports: [NgTemplateOutlet],
  templateUrl: './campo-component.html',
  styleUrl: './campo-component.scss',
})
export class CampoComponent {
  readonly rotulo = input.required<string>();
  /** Para um conjunto de opções, em que cada uma já tem o próprio rótulo. */
  readonly grupo = input(false);
  readonly controle = input<AbstractControl>();

  protected get erro(): string | null {
    const controle = this.controle();
    return controle?.touched ? (controle.errors?.['mensagem'] ?? null) : null;
  }
}
