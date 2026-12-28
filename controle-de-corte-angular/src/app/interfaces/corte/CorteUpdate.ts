export interface CorteUpdateRequest {
  dataDeCorte: string | null;
  nomeModelo: string;
  quantidadeTotal: number | null;
  observacao: string | null;
  idCortador: number | null;
  idEnfestador: number | null;
  loteFormatado: string;
}
