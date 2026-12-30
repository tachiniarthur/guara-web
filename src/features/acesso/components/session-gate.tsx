"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/session";
import { useAuthFlow } from "@/stores/auth-flow";

import { redirectFor, type SessionArea } from "../session-redirect";

/**
 * Porteiro de cada área (app, entrada e onboarding), com login de verdade. No protótipo (sem API
 * e Supabase) não faz nada: todas as telas abrem com os dados de exemplo.
 */
export function SessionGate({ area, children }: { area: SessionArea; children: ReactNode }) {
  const { status, live, refresh } = useSession();
  const router = useRouter();
  const passwordPending = useAuthFlow((state) => state.passwordPending);
  const signUpPending = useAuthFlow((state) => state.signUpPending);
  const target = live ? redirectFor(area, status, { passwordPending, signUpPending }) : null;

  useEffect(() => {
    if (target) router.replace(target);
  }, [target, router]);

  if (!live) return children;
  if (status === "unavailable") {
    return (
      <div
        role="alert"
        className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center"
      >
        <p className="m-0 max-w-[26rem] text-15 leading-normal text-mist">
          Não conseguimos falar com o Guará agora. Sua conta está salva; tente de novo em instantes.
        </p>
        <Button variant="primary" onClick={() => void refresh({ showLoading: true })}>
          <span>Tentar de novo</span>
        </Button>
      </div>
    );
  }
  if (status === "loading" || target) {
    return (
      <div
        role="status"
        className="flex min-h-dvh flex-col items-center justify-center gap-1.5 px-6 text-center"
      >
        <span className="text-15 text-sand">Preparando sua conta…</span>
        <span className="text-13 text-caption">Pode levar alguns segundos.</span>
      </div>
    );
  }
  return children;
}
