import { useSyncExternalStore } from "react";

/** Os pontos de quebra `lg` e `xl` do CSS (`globals.css`), para quando esconder não basta. */
export const DESKTOP_QUERY = "(min-width: 75rem)";
export const WIDE_DESKTOP_QUERY = "(min-width: 100rem)";

/** Se a consulta de mídia vale agora; `false` no servidor. */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
