export type TipoDeRelatorio = 'resumo' | 'pessoas' | 'evolucao';

export interface PedidoDeRelatorio {
  tipo: TipoDeRelatorio;
  dataInicial: string;
  dataFinal: string;
  listarLotes: boolean;
  cortadores: number[];
  enfestadores: number[];
}
