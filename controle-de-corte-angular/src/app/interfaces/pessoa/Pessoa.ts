export type Funcao = 'cortador' | 'enfestador';

export interface Pessoa {
  id: number;
  nome: string;
  quantidadeDeCortes: number;
  dataDeCadastro: string;
}
