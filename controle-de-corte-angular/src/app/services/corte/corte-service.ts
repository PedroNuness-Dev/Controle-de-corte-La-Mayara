import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CorteResponse } from '../../interfaces/corte/CorteResponse';
import { Observable } from 'rxjs';
import { CorteUpdateRequest } from '../../interfaces/corte/CorteUpdate';
import { NovosCortes } from '../../interfaces/corte/NovosCortes';
import { semAvisoDeErro } from '../../interceptors/erro-interceptor';

@Injectable({
  providedIn: 'root',
})
export class CorteService {

  url = `http://${window.location.hostname}:8080/corte`

  http = inject(HttpClient);

  buscarCortesDoMes(mes : number | null, ano : number | null, onlyMonth : boolean) : Observable<CorteResponse[]>{    

    return this.http.get<CorteResponse[]>(`${this.url}/buscar/mes?mes=${mes}&ano=${ano}&onlyMonth=${onlyMonth}`)      
  }

  buscarCortesDoMesPorStatus(status:string, ano : number, mes : number) : Observable<CorteResponse[]>{

    return this.http.get<CorteResponse[]>(`${this.url}/buscar/mes/status?mes=${mes}&ano=${ano}&status=${status}`)
  }  

  atualizarCorte(idCorte: number, corteParaAtualizar: CorteUpdateRequest):Observable<CorteResponse>{

    return this.http.put<CorteResponse>(`${this.url}/atualizar/${idCorte}`,corteParaAtualizar);
  }

  buscarCortePorNomeOuLote(tipoBuscado : string, mes : number ,ano : number) : Observable<CorteResponse[]>{
    return this.http.get<CorteResponse[]>(`${this.url}/buscar`, { params: { tipo: tipoBuscado, mes, ano } })
  }

  buscarComQuantidadesDiferentes() : Observable<CorteResponse[]>{
    return this.http.get<CorteResponse[]>(`${this.url}/buscar/quantidades-diferentes`, { context: semAvisoDeErro() })
  }

  adicionarCortes(cortes : NovosCortes) : Observable<CorteResponse[]>{
    return this.http.post<CorteResponse[]>(`${this.url}/varios`, cortes);
  }

  cancelarCorte(idCorte : number) : Observable<void>{
    return this.http.put<void>(`${this.url}/${idCorte}/cancelar`,null)
  }

  excluirCorte(id : number):Observable<void>{
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
