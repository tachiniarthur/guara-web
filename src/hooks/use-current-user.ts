"use client";

import { useQuery } from "@tanstack/react-query";

import { zShellDtoOutput } from "@/lib/api-contract/zod.gen";
import { apiQuery } from "@/lib/api-query";
import { EMPTY_VALUE } from "@/lib/format";
import { useSession } from "@/lib/session";
import { getSupabase } from "@/lib/supabase";

/** Quem está logado, como a moldura do app mostra; "—" no que ainda não chegou ou não existe. */
export type CurrentUser = {
  firstName: string;
  fullName: string;
  initials: string;
  email: string;
  /** "2 de 4 bancos conectados". */
  banksLabel: string;
  unreadNotifications: number;
};

/** O usuário de exemplo do protótipo. */
export const PROTOTYPE_USER: CurrentUser = {
  firstName: "Arthur",
  fullName: "Arthur Rocha",
  initials: "AR",
  email: "arthur@exemplo.com",
  banksLabel: "2 de 4 bancos conectados",
  unreadNotifications: 3,
};

/** As notificações novas aparecem no menu mais cedo que o resto das telas. */
const SHELL_STALE_TIME = 60_000;

/** Nome, bancos e notificações vêm da API; o e-mail, da sessão. No protótipo, os de exemplo. */
export function useCurrentUser(): CurrentUser {
  const { live, status } = useSession();
  // Termos e Privacidade também abrem sem login.
  const hasAccount = live && (status === "signedIn" || status === "onboarding");
  const { data: shell } = useQuery(
    apiQuery("/v1/screens/shell", zShellDtoOutput, {
      enabled: hasAccount,
      staleTime: SHELL_STALE_TIME,
    }),
  );
  const { data: email } = useQuery({
    queryKey: ["session", "email"],
    queryFn: async () => (await getSupabase().auth.getSession()).data.session?.user.email ?? null,
    enabled: hasAccount,
    staleTime: Infinity,
  });
  if (!live) return PROTOTYPE_USER;
  return {
    firstName: shell?.firstName ?? EMPTY_VALUE,
    fullName: shell?.fullName ?? EMPTY_VALUE,
    // Sem nome no perfil, as duas primeiras letras do e-mail.
    initials: shell?.initials ?? email?.slice(0, 2).toUpperCase() ?? "",
    email: email ?? EMPTY_VALUE,
    banksLabel: shell?.banksLabel ?? EMPTY_VALUE,
    unreadNotifications: shell?.unreadNotifications ?? 0,
  };
}
