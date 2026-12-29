import { HttpClient, HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { NovosCortes } from '../../interfaces/corte/NovosCortes';
import { DadosDoItem, ItemDaFila, LoteRecente } from '../../interfaces/fila/ItemDaFila';
import { LoteResponse } from '../../interfaces/lote/LoteResponse';

@Injectable({ providedIn: 'root' })
export class FilaService {
  private readonly http = inject(HttpClient);
  private readonly url = `http://${window.location.hostname}:8080/fila`;

  buscarFila(context?: HttpContext): Observable<ItemDaFila[]> {
    return this.http.get<ItemDaFila[]>(this.url, { context });
  }

  buscarEmCorte(context?: HttpContext): Observable<ItemDaFila[]> {
    return this.http.get<ItemDaFila[]>(`${this.url}/em-corte`, { context });
  }

  buscarConcluidos(
    dataInicial: string,
    dataFinal: string,
    context?: HttpContext,
  ): Observable<ItemDaFila[]> {
    return this.http.get<ItemDaFila[]>(`${this.url}/concluidos`, {
      params: { dataInicial, dataFinal },
      context,
    });
  }

  buscarLotesRecentes(): Observable<LoteRecente[]> {
    return this.http.get<LoteRecente[]>(`${this.url}/lotes-recentes`);
  }

  buscarNovoLote(): Observable<LoteResponse> {
    return this.http.get<LoteResponse>(`${this.url}/novo-lote`);
  }

  adicionar(dados: DadosDoItem): Observable<ItemDaFila> {
    return this.http.post<ItemDaFila>(this.url, dados);
  }

  atualizar(id: number, dados: DadosDoItem): Observable<ItemDaFila> {
    return this.http.put<ItemDaFila>(`${this.url}/${id}`, dados);
  }

  ordenar(ids: number[]): Observable<ItemDaFila[]> {
    return this.http.put<ItemDaFila[]>(`${this.url}/ordem`, { ids });
  }

  mudarPrioridade(id: number, ativa: boolean): Observable<ItemDaFila> {
    return this.http.patch<ItemDaFila>(`${this.url}/${id}/prioridade`, null, {
      params: { ativa },
    });
  }

  cadastrarCortes(id: number, cortes: NovosCortes): Observable<ItemDaFila> {
    return this.http.post<ItemDaFila>(`${this.url}/${id}/cortes`, cortes);
  }

  cadastrar(id: number, loteFormatado: string | null): Observable<ItemDaFila> {
    return this.http.patch<ItemDaFila>(`${this.url}/${id}/cadastrar`, { loteFormatado });
  }

  informarLote(id: number, loteFormatado: string): Observable<ItemDaFila> {
    return this.http.patch<ItemDaFila>(`${this.url}/${id}/lote`, { loteFormatado });
  }

  voltarParaFila(id: number): Observable<ItemDaFila> {
    return this.http.patch<ItemDaFila>(`${this.url}/${id}/voltar`, null);
  }

  excluir(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
