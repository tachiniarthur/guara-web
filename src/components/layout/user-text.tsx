"use client";

import { useCurrentUser } from "@/hooks/use-current-user";
import { withFirstName } from "@/lib/live-format";

/** "Olá, Marina": a saudação com o primeiro nome de quem está logado. */
export function UserGreeting({ text }: { text: string }) {
  return <>{withFirstName(text, useCurrentUser().firstName)}</>;
}

/** E-mail de quem está logado, dentro de um texto. */
export function UserEmail() {
  return <>{useCurrentUser().email}</>;
}

/** Primeiro nome de quem está logado. */
export function UserFirstName() {
  return <>{useCurrentUser().firstName}</>;
}

/** Iniciais de quem está logado (para dentro do círculo). */
export function UserInitialsText() {
  return <>{useCurrentUser().initials}</>;
}
