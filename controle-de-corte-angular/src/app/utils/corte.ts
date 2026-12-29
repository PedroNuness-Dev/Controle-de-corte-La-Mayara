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

export function agruparPorLote(cortes: CorteResponse[]): Map<string, CorteResponse[]> {
  const lotes = new Map<string, CorteResponse[]>();
  for (const corte of cortes) {
    const doLote = lotes.get(corte.loteFormatado);
    if (doLote) doLote.push(corte);
    else lotes.set(corte.loteFormatado, [corte]);
  }
  return lotes;
}

/** Do lote mais novo para o mais antigo, no formato número/ano. */
export function compararLotes(a: string, b: string): number {
  const [numeroA, anoA] = a.split('/').map(Number);
  const [numeroB, anoB] = b.split('/').map(Number);
  return anoB - anoA || numeroB - numeroA;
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
