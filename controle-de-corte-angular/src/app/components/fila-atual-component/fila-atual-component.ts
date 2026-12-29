import { Component } from '@angular/core';
import { FilaAguardandoComponent } from '../fila-aguardando-component/fila-aguardando-component';
import { FilaEmCorteComponent } from '../fila-em-corte-component/fila-em-corte-component';

@Component({
  selector: 'app-fila-atual-component',
  imports: [FilaAguardandoComponent, FilaEmCorteComponent],
  templateUrl: './fila-atual-component.html',
  styleUrl: './fila-atual-component.scss',
})
export class FilaAtualComponent {
  protected irPara(secao: HTMLElement): void {
    secao.scrollIntoView();
  }
}
