/** Escolhas guardadas neste navegador. Sem acesso ao armazenamento, valem só até recarregar a página. */
export function lerPreferencia(chave: string): boolean {
  try {
    return localStorage.getItem(chave) === 'sim';
  } catch {
    return false;
  }
}

export function salvarPreferencia(chave: string, ligada: boolean): void {
  try {
    localStorage.setItem(chave, ligada ? 'sim' : 'nao');
  } catch {
    return;
  }
}
