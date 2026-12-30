"use client";

import { usePathname } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { Rail } from "@/components/layout/rail";
import { SettingsEffects } from "@/components/layout/settings-effects";
import { Sidebar } from "@/components/layout/sidebar";
import { ValuesMask } from "@/components/layout/values-mask";
import { cn } from "@/lib/utils";

import { AddressEffects } from "./address-effects";
import { ShellChrome } from "./shell-chrome";
import { useChatFollowsRoute } from "./use-chat-follows-route";
import { useChatLayout } from "./use-chat-layout";
import { usePrefetchScreens } from "./use-prefetch-screens";

/**
 * Estrutura do app pelas classes de janela:
 * compacto (< 600): barra inferior · médio (600–1199): trilho + atalho do chat na borda ·
 * grande (≥ 1200): menu lateral + painel de conversas à direita (conversa aberta a partir de 1600).
 *
 * O chat funciona em qualquer tela: a partir de 1600 px, nas telas com painel lateral, a conversa
 * fica fixa à direita; nas demais situações ela abre por cima da tela (gaveta ou tela cheia).
 */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const chat = useChatLayout(pathname);
  useChatFollowsRoute(pathname);
  // Com a tela aberta pronta, as outras abas do menu já vêm por trás.
  usePrefetchScreens();
  return (
    <div className="relative flex min-h-dvh">
      <Sidebar className="hidden lg:flex" />
      <Rail className="hidden md:flex lg:hidden" />
      {/*
       * Com o atalho do chat na borda direita, a página guarda uma calha para ele: os cards não
       * passam por baixo do atalho (tablet e desktop sem painel de conversas).
       */}
      <main
        className={cn(
          "@container min-w-0 flex-1",
          chat.hasTabletHandle && "md:pr-9",
          chat.hasDesktopHandle ? "lg:pr-8" : "lg:pr-0",
        )}
      >
        {children}
      </main>
      <ValuesMask />
      <SettingsEffects />
      <ShellChrome chat={chat} />
      <Suspense>
        <AddressEffects />
      </Suspense>
    </div>
  );
}
