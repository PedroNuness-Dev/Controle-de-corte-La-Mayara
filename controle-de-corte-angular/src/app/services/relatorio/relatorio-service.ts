import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { catchError, from, Observable, switchMap, throwError } from 'rxjs';
import { semAvisoDeErro } from '../../interceptors/erro-interceptor';
import { QuantidadeDeCortes } from '../../interfaces/corte/QuantidadeDeCortesResponse';
import { PedidoDeRelatorio, TipoDeRelatorio } from '../../interfaces/relatorio/PedidoDeRelatorio';

const CAMINHO: Record<TipoDeRelatorio, string> = {
  resumo: 'cortes',
  pessoas: 'pessoas',
  evolucao: 'evolucao',
};

@Injectable({
  providedIn: 'root',
})
export class RelatorioService {
  private http = inject(HttpClient);

  private url = `http://${window.location.hostname}:8080/relatorio`;

  buscarQuantidadeDeCortesDoMes(mes: number, ano: number): Observable<QuantidadeDeCortes> {
    const params = new HttpParams().set('mes', mes).set('ano', ano);
    return this.http.get<QuantidadeDeCortes>(`${this.url}/quantidade/registros`, { params });
  }

  gerarPdf(pedido: PedidoDeRelatorio): Observable<Blob> {
    const { tipo, dataInicial, dataFinal } = pedido;
    const params = { dataInicial, dataFinal, ...this.filtrosDoTipo(pedido) };

    return this.http
      .get(`${this.url}/${CAMINHO[tipo]}/pdf`, {
        params,
        responseType: 'blob',
        context: semAvisoDeErro(),
      })
      .pipe(catchError((erro) => this.tratarErroBlob(erro)));
  }

  /** Download automático do Blob. */
  baixarArquivo(blob: Blob, nomeArquivo: string): void {
    const objectUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objectUrl;
    a.download = nomeArquivo;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(objectUrl);
  }

  private filtrosDoTipo({
    tipo,
    listarLotes,
    cortadores,
    enfestadores,
  }: PedidoDeRelatorio): Record<string, string | boolean> {
    switch (tipo) {
      case 'resumo':
        return { listarLotes };
      case 'pessoas':
        return { cortadores: cortadores.join(), enfestadores: enfestadores.join() };
      case 'evolucao':
        return {};
    }
  }

  /**
   * Com responseType 'blob', o corpo de um erro também chega como Blob.
   * Aqui lemos esse Blob como texto e extraímos a mensagem do backend.
   */
  private tratarErroBlob(erro: HttpErrorResponse): Observable<never> {
    if (erro.error instanceof Blob) {
      return from(erro.error.text()).pipe(
        switchMap((texto) => {
          let mensagem = texto;
          try {
            const json = JSON.parse(texto);
            mensagem = json.message ?? json.mensagem ?? json.detail ?? texto;
          } catch {
            /* não era JSON, usa o texto cru */
          }
          return throwError(() => new Error(mensagem || 'Erro ao gerar o relatório.'));
        }),
      );
    }
    return throwError(() => erro);
  }
}
