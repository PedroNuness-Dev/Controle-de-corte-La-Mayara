const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

/** Ignora maiúsculas e acentos. */
export function contemTexto(textos: string[], termo: string): boolean {
  const procurado = normalizar(termo);
  return textos.some((texto) => normalizar(texto).includes(procurado));
}
