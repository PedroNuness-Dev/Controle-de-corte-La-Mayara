import { Component, inject } from '@angular/core';
import { AvisoService } from '../../services/aviso/aviso-service';

@Component({
  selector: 'app-avisos-component',
  imports: [],
  templateUrl: './avisos-component.html',
  styleUrl: './avisos-component.scss',
})
export class AvisosComponent {
  private readonly avisoService = inject(AvisoService);

  protected readonly avisos = this.avisoService.avisos;

  protected fechar(id: number): void {
    this.avisoService.fechar(id);
  }
}
