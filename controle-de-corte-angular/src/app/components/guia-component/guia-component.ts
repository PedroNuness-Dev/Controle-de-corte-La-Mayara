import { Component } from '@angular/core';

@Component({
  selector: 'app-guia-component',
  templateUrl: './guia-component.html',
  styleUrl: './guia-component.scss',
})
export class GuiaComponent {
  protected irPara(assunto: HTMLElement): void {
    assunto.scrollIntoView({ behavior: 'smooth' });
  }
}
