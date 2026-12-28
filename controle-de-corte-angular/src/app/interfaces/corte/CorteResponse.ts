import { CortadorResponse } from '../cortador/CortadorResponse';
import { EnfestadorResponse } from '../enfestador/EnfestadorResponse';
import { LoteResponse } from '../lote/LoteResponse';
import { StatusCorte } from './StatusCorte';

export interface CorteResponse {
  id: number;
  dataDeCorte: string | null;
  dataDeRegistro: string;
  nomeModelo: string;
  quantidadeTotal: number;
  corteStatus: StatusCorte;
  loteFormatado: string;
  lote: LoteResponse;
  enfestador: EnfestadorResponse | null;
  cortador: CortadorResponse | null;
  observacao: string | null;
}
