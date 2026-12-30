/** Texto sem acentos, maiúsculas nem espaços nas pontas, para comparar buscas. */
export function normalizeForSearch(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

/** Se `text` contém a busca (vazia: sempre). */
export function matchesSearch(text: string, query: string): boolean {
  return normalizeForSearch(text).includes(normalizeForSearch(query));
}
