"use client";

import type { ReactNode } from "react";

import { IconButton, IconButtonLink } from "@/components/ui/icon-button";
import { useCurrentUser } from "@/hooks/use-current-user";
import { cn } from "@/lib/utils";

import { AccountMenuButton } from "./account-menu";
import { BrandLockup } from "./brand";

type MobileHeaderProps = {
  /** "brand": logo e nome; caso contrário, título centralizado. */
  variant?: "brand" | "title";
  title?: string;
  subtitle?: string;
  /** Link de volta (seta) ou de fechar (x) à esquerda. */
  back?: string;
  /** Seta de volta que executa uma ação, em vez de um link. */
  onBack?: () => void;
  close?: string;
  /** Ações à direita (antes do botão da conta). */
  actions?: ReactNode;
  /** Mostra o botão com as iniciais que abre o menu da conta. */
  account?: boolean;
  /** Mostra o sino de notificações (variante "brand"). */
  notifications?: boolean;
  /** Reserva 44px à direita mesmo sem ações, para o título ficar no centro da barra. */
  balanced?: boolean;
  className?: string;
};

/** Barra superior das telas compactas (até 599 px). Some a partir do tablet. */
export function MobileHeader({
  variant = "title",
  title,
  subtitle,
  back,
  onBack,
  close,
  actions,
  account = false,
  notifications = false,
  balanced = false,
  className,
}: MobileHeaderProps) {
  const user = useCurrentUser();
  return (
    <header className={cn("flex h-15 shrink-0 items-center gap-2 px-2 md:hidden", className)}>
      {variant === "brand" ? (
        <>
          <div className="pl-2">
            <BrandLockup size="md" />
          </div>
          <div className="grow" />
        </>
      ) : (
        <>
          {back ? (
            <IconButtonLink href={back} icon="chevron-left" label="Voltar" variant="ghost" />
          ) : onBack ? (
            <IconButton icon="chevron-left" label="Voltar" variant="ghost" onClick={onBack} />
          ) : close ? (
            <IconButtonLink href={close} icon="x" label="Fechar" variant="ghost" />
          ) : (
            <div className="w-11 shrink-0" />
          )}
          <div className="flex min-w-0 grow flex-col items-center leading-[1.3]">
            {title && <strong className="text-16">{title}</strong>}
            {subtitle && <span className="text-12 text-caption">{subtitle}</span>}
          </div>
        </>
      )}
      <div className={cn("flex items-center gap-1", balanced && "min-w-11 justify-end")}>
        {notifications && (
          <IconButtonLink
            href="/notificacoes"
            icon="bell"
            label={`Notificações, ${user.unreadNotifications} novas`}
            variant="ghost"
          />
        )}
        {actions}
        {account && <AccountMenuButton />}
      </div>
    </header>
  );
}
