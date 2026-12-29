import { CorteResponse } from '../interfaces/corte/CorteResponse';
import { CorteUpdateRequest } from '../interfaces/corte/CorteUpdate';
import { StatusCorte } from '../interfaces/corte/StatusCorte';
import { dataBrParaIso, mesDe, mesDoRegistro, mesesEntre, nomeDoMes } from './data';

export const ROTULO_STATUS: Record<StatusCorte, string> = {
  PENDENTE: 'Pendente',
  ENFESTADO: 'Enfestado',
  CORTADO: 'Cortado',
  CANCELADO: 'Cancelado',
};

export function paraAtualizacao(corte: CorteResponse): CorteUpdateRequest {
  return {
    dataDeCorte: dataBrParaIso(corte.dataDeCorte),
    nomeModelo: corte.nomeModelo,
    quantidadeTotal: corte.quantidadeTotal,
    observacao: corte.observacao,
    idCortador: corte.cortador?.id ?? null,
    idEnfestador: corte.enfestador?.id ?? null,
    loteFormatado: corte.loteFormatado,
  };
}

export function menorQuantidade(cortes: CorteResponse[]): number {
  return Math.min(...cortes.map(({ quantidadeTotal }) => quantidadeTotal));
}

export function ehDeOutroMes(corte: CorteResponse, hoje = new Date()): boolean {
  return mesesEntre(mesDoRegistro(corte.dataDeRegistro), mesDe(hoje)) !== 0;
}

export function rotuloOutroMes(corte: CorteResponse, hoje = new Date()): string {
  const registro = mesDoRegistro(corte.dataDeRegistro);
  const nome = nomeDoMes(registro);

  return mesesEntre(registro, mesDe(hoje)) === 1
    ? `Mês anterior: ${nome}`
    : `De ${nome} de ${registro.ano}`;
}
