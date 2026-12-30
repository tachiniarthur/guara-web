import { useSyncExternalStore } from "react";

const subscribeNothing = () => () => {};

/**
 * `false` no servidor e na hidratação; `true` depois. Para o que só o navegador sabe (respostas
 * guardadas na aba, tipo de aparelho) sem divergir do HTML do servidor.
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false,
  );
}
