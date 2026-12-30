"use client";

import { notFound } from "next/navigation";

import { MobileHeader } from "@/components/layout/mobile-header";
import {
  OnboardingActions,
  OnboardingShell,
  OnboardingSteps,
  stepFrame,
} from "@/components/layout/onboarding-shell";
import { LoadingStatus } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { ButtonLink } from "@/components/ui/button";
import { MobileActionBar } from "@/components/ui/form";
import { useSession } from "@/lib/session";

import { useQuestionnaire } from "../investor-profile";
import { QuestionContinue } from "./question-continue";
import { QuestionFields } from "./question-fields";
import { RequireEarlierAnswers } from "./require-earlier-answers";

/** Onboarding 3 · uma pergunta do perfil de investidor. Obrigatória: não dá para pular. */
export function QuestionStep({ number }: { number: number }) {
  const { live } = useSession();
  const { data, isLoadingError } = useQuestionnaire({ enabled: live });
  const total = data?.questions.length;
  const question = data?.questions[number - 1];
  if (data && !question) notFound();

  const back = number === 1 ? "/onboarding/bancos" : `/onboarding/perfil/${number - 1}`;
  const next =
    number === total ? "/onboarding/perfil/resultado" : `/onboarding/perfil/${number + 1}`;
  const hasFailed = !live || isLoadingError;

  return (
    <OnboardingShell
      {...stepFrame}
      mobileTop={<MobileHeader title="Perfil de investidor" back={back} balanced />}
      mobileActions={
        question && (
          <MobileActionBar>
            <QuestionContinue scope="onboarding" number={number} href={next} className="grow" />
          </MobileActionBar>
        )
      }
    >
      <RequireEarlierAnswers before={number} scope="onboarding" />
      <OnboardingSteps current={3} />
      {hasFailed && <ErrorBlock />}
      {!hasFailed && !question && <LoadingStatus />}
      {!hasFailed && question && (
        <QuestionFields
          question={question}
          number={number}
          scope="onboarding"
          kicker={`Pergunta ${number} de ${total}`}
        />
      )}
      <OnboardingActions>
        <ButtonLink href={back} variant="secondary" size="xl">
          <span>Voltar</span>
        </ButtonLink>
        <div className="grow" />
        {question && <QuestionContinue scope="onboarding" number={number} href={next} />}
      </OnboardingActions>
    </OnboardingShell>
  );
}
