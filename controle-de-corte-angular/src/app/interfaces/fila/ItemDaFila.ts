import { StatusCorte } from '../corte/StatusCorte';

export type StatusDaFila = 'NA_FILA' | 'CADASTRADO';

export interface CorteDaFila {
  id: number;
  nomeModelo: string;
  status: StatusCorte;
  enfestador: string | null;
  cortador: string | null;
  dataDeCorte: string | null;
}

export interface ItemDaFila {
  id: number;
  nomeModelo: string;
  quantidade: number;
  observacao: string | null;
  prioridade: boolean;
  status: StatusDaFila;
  dataDeInsercao: string;
  dataDeCadastro: string | null;
  dataDeConclusao: string | null;
  loteFormatado: string | null;
  cortes: CorteDaFila[];
}

export type DadosDoItem = Pick<
  ItemDaFila,
  'nomeModelo' | 'quantidade' | 'observacao' | 'prioridade'
>;

export interface LoteRecente {
  loteFormatado: string;
  cortes: string[];
}
