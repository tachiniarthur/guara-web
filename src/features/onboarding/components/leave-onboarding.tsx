"use client";

import { useRouter } from "next/navigation";

import { BackButton } from "@/components/ui/back-link";
import { useSession } from "@/lib/session";

/**
 * Volta para a escolha de como entrar. Antes do plano só existe a entrada (o CPF, quando pedido,
 * já está salvo), então a sessão recém-aberta é fechada.
 */
export function useLeaveOnboarding() {
  const router = useRouter();
  const { live, signOut } = useSession();
  return async () => {
    if (live) await signOut();
    router.replace("/boas-vindas");
  };
}

export function LeaveOnboardingLink({ className }: { className?: string }) {
  const leave = useLeaveOnboarding();
  return <BackButton onClick={() => void leave()} className={className} />;
}
