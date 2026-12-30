/**
 * Menos movimento pedido no sistema ou em Configurações ("Reduzir animações", que marca o
 * `<html data-reduce-motion>`). Para o que anima por JavaScript; o CSS já trata os dois.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  if (document.documentElement.hasAttribute("data-reduce-motion")) return true;
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}
