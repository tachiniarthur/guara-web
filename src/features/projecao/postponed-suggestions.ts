import * as z from "zod";

/** Da conta: some ao sair (`clearPersistedQueries`, em `lib/query-persist.ts`). */
const STORAGE_KEY = "guara:sugestoes-vistas";
const PostponedKeysSchema = z.array(z.string());

/** Sugestões adiadas ("Agora não"): só voltam quando a pessoa reabrir o navegador. */
export function readPostponedSuggestions(): string[] {
  try {
    const stored: unknown = JSON.parse(window.sessionStorage.getItem(STORAGE_KEY) ?? "[]");
    return PostponedKeysSchema.catch([]).parse(stored);
  } catch {
    // Sem armazenamento ou com texto que não é JSON: nada foi adiado.
    return [];
  }
}

export function postponeSuggestions(keys: readonly string[]): void {
  try {
    const postponed = [...readPostponedSuggestions(), ...keys];
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(postponed));
  } catch {
    // Sem armazenamento: a sugestão pode aparecer de novo ao recarregar.
  }
}
