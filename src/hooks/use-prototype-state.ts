"use client";

import { useSearchParams } from "next/navigation";

import { useSession } from "@/lib/session";

/**
 * O estado de exemplo pedido no endereço (`?estado=vencido`), para mostrar uma tela que só acontece
 * depois de um erro. Só no protótipo: com login de verdade, a tela segue o que aconteceu. Quem usa
 * fica dentro de um `<Suspense>`, para a página continuar gerada no build.
 */
export function usePrototypeState<T>(states: Record<string, T>): T | null {
  const requested = useSearchParams().get("estado");
  const { live } = useSession();
  if (live || requested === null) return null;
  return Object.hasOwn(states, requested) ? (states[requested] ?? null) : null;
}
