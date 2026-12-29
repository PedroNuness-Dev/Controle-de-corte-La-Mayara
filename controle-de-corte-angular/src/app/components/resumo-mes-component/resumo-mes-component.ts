import { Component, computed, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { QuantidadeDeCortes } from '../../interfaces/corte/QuantidadeDeCortesResponse';

@Component({
  selector: 'app-resumo-mes-component',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './resumo-mes-component.html',
  styleUrl: './resumo-mes-component.scss',
})
export class ResumoMesComponent {
  readonly mes = input.required<string>();
  readonly quantidades = input<QuantidadeDeCortes>();

  protected readonly porStatus = computed(() => {
    const quantidades = this.quantidades();

    return [
      { classe: 'pendente', rotulo: 'Pendentes', valor: quantidades?.quantidadePendentes },
      { classe: 'enfestado', rotulo: 'Enfestados', valor: quantidades?.quantidadeEnfestados },
      { classe: 'cortado', rotulo: 'Cortados', valor: quantidades?.quantidadeCortados },
      { classe: 'cancelado', rotulo: 'Cancelados', valor: quantidades?.quantidadeCancelados },
    ];
  });
}
