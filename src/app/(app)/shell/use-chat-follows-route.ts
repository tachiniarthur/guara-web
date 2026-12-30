"use client";

import { useEffect } from "react";

import { useChatPanel } from "@/stores/chat-panel";

/** Meu perfil e Configurações (e as telas dentro deles). */
const isAccountPage = (pathname: string) =>
  pathname === "/perfil" || pathname.startsWith("/perfil/") || pathname === "/configuracoes";

/**
 * O painel do chat acompanha a navegação:
 *
 * - guarda a última tela fora das conversas, para o "Sair da tela cheia" voltar a ela;
 * - ao entrar em Meu perfil ou Configurações, o chat e o histórico fecham com as animações de saída
 *   de sempre. Fecha já no clique do link (a tela nova abre sem o painel piscar) e, para o voltar e
 *   avançar do navegador, também quando a rota muda.
 */
export function useChatFollowsRoute(pathname: string): void {
  useEffect(() => {
    const closeOnAccountLink = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement) || link.origin !== window.location.origin) return;
      if (isAccountPage(link.pathname)) useChatPanel.getState().close();
    };
    document.addEventListener("click", closeOnAccountLink, true);
    return () => document.removeEventListener("click", closeOnAccountLink, true);
  }, []);

  useEffect(() => {
    const { open, close, setLastScreen } = useChatPanel.getState();
    if (isAccountPage(pathname) && open) close();
    if (!pathname.startsWith("/conversas")) setLastScreen(pathname + window.location.search);
  }, [pathname]);
}
