"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useHydrated } from "@/hooks/use-hydrated";
import { useProfileAnswers, type QuestionnaireScope } from "@/stores/profile-answers";

import { firstUnanswered } from "../answers";

const QUESTION_HREF: Record<QuestionnaireScope, (number: number) => string> = {
  onboarding: (number) => `/onboarding/perfil/${number}`,
  refazer: (number) => `/perfil/investidor?pergunta=${number}`,
};

/**
 * O questionário é respondido em ordem: quem abre uma pergunta (ou o resultado, com `before` =
 * total + 1) pelo endereço, sem ter respondido as anteriores, volta para a primeira que falta.
 */
export function RequireEarlierAnswers({
  before,
  scope,
}: {
  before: number;
  scope: QuestionnaireScope;
}) {
  const router = useRouter();
  // Durante a hidratação a store mostra o estado inicial (vazio), não as respostas guardadas na aba:
  // sem esperar, recarregar a página no meio do questionário voltava para a pergunta 1.
  const isHydrated = useHydrated();
  const missing = useProfileAnswers((state) => firstUnanswered(state.answers[scope], before));

  useEffect(() => {
    if (isHydrated && missing) router.replace(QUESTION_HREF[scope](missing));
  }, [isHydrated, missing, router, scope]);

  return null;
}
