import { ItemDaFila } from '../interfaces/fila/ItemDaFila';

export function itemDaFilaDeTeste(dados: Partial<ItemDaFila> = {}): ItemDaFila {
  return {
    id: 1,
    nomeModelo: 'Conjunto Ursinho',
    quantidade: 320,
    observacao: null,
    prioridade: false,
    status: 'NA_FILA',
    dataDeInsercao: '29/12/2026',
    dataDeCadastro: null,
    dataDeConclusao: null,
    loteFormatado: null,
    cortes: [],
    ...dados,
  };
}
