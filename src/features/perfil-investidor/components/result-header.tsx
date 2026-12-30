"use client";

import { MobileHeader } from "@/components/layout/mobile-header";
import { useSession } from "@/lib/session";

import { useQuestionnaire } from "../investor-profile";

/** Cabeçalho do resultado no celular: volta para a última pergunta. */
export function ResultHeader() {
  const { live } = useSession();
  const lastQuestion = useQuestionnaire({ enabled: live }).data?.questions.length ?? 1;
  return (
    <MobileHeader
      title="Perfil de investidor"
      back={`/onboarding/perfil/${lastQuestion}`}
      balanced
    />
  );
}
