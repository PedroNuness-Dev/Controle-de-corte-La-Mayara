import { CorteResponse } from '../interfaces/corte/CorteResponse';

export function corteDeTeste(dados: Partial<CorteResponse> = {}): CorteResponse {
  return {
    id: 1,
    nomeModelo: 'Macacão Plush',
    quantidadeTotal: 100,
    corteStatus: 'PENDENTE',
    loteFormatado: '62/2026',
    dataDeRegistro: '10/12/2026',
    dataDeCorte: null,
    observacao: '',
    lote: { id: 1, numero_lote: '62', ano: new Date(2026, 0) },
    enfestador: null,
    cortador: null,
    ...dados,
  };
}
