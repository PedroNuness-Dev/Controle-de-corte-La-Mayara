import { computed, inject, Injectable, signal } from '@angular/core';
import { Subscription } from 'rxjs';
import { CorteResponse } from '../../interfaces/corte/CorteResponse';
import { CorteService } from '../corte/corte-service';

/** Lotes em que nem todos os cortes têm a mesma quantidade. */
@Injectable({ providedIn: 'root' })
export class DivergenciaService {
  private readonly corteService = inject(CorteService);
  private readonly cortes = signal<CorteResponse[]>([]);
  private buscaEmAndamento?: Subscription;

  readonly porLote = computed(() => {
    const lotes = new Map<string, CorteResponse[]>();
    for (const corte of this.cortes()) {
      lotes.set(corte.loteFormatado, [...(lotes.get(corte.loteFormatado) ?? []), corte]);
    }
    return lotes;
  });

  atualizar(): void {
    this.buscaEmAndamento?.unsubscribe();
    this.buscaEmAndamento = this.corteService.buscarComQuantidadesDiferentes().subscribe({
      next: (cortes) => this.cortes.set(cortes),
      error: () => undefined,
    });
  }

  atinge({ loteFormatado, corteStatus }: CorteResponse): boolean {
    return corteStatus !== 'CANCELADO' && this.porLote().has(loteFormatado);
  }
}
