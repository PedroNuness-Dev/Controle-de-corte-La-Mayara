export interface MesDeReferencia {
  ano: number;
  mes: number;
}

const DATA_BR = /^(\d{2})\/(\d{2})\/(\d{4})$/;

const dois = (valor: number) => String(valor).padStart(2, '0');

export function paraIso(data: Date): string {
  return `${data.getFullYear()}-${dois(data.getMonth() + 1)}-${dois(data.getDate())}`;
}

/** Converte dd/MM/yyyy, formato da API, para yyyy-MM-dd. Datas já em ISO não mudam. */
export function dataBrParaIso(data: string | null): string | null {
  return data?.replace(DATA_BR, '$3-$2-$1') || null;
}

export function mesDe(data: Date): MesDeReferencia {
  return { ano: data.getFullYear(), mes: data.getMonth() + 1 };
}

export function mesDoRegistro(data: string): MesDeReferencia {
  const [ano, mes] = (dataBrParaIso(data) ?? '').split('-').map(Number);
  return { ano, mes };
}

export function mesParaInput({ ano, mes }: MesDeReferencia): string {
  return `${ano}-${dois(mes)}`;
}

export function mesDoInput(valor: string): MesDeReferencia {
  const [ano, mes] = valor.split('-').map(Number);
  return { ano, mes };
}

export function mesesEntre(inicio: MesDeReferencia, fim: MesDeReferencia): number {
  return (fim.ano - inicio.ano) * 12 + (fim.mes - inicio.mes);
}

export function nomeDoMes({ ano, mes }: MesDeReferencia): string {
  return new Date(ano, mes - 1).toLocaleDateString('pt-BR', { month: 'long' });
}

/** Recebe datas em yyyy-MM-dd. */
export function passaDeMeses(inicio: string, fim: string, meses: number): boolean {
  const [ano, mes, dia] = inicio.split('-').map(Number);
  return fim >= paraIso(new Date(ano, mes - 1 + meses, dia));
}
