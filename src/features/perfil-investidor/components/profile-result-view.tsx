"use client";

import type { ReactNode } from "react";

import { donutSizes } from "@/components/charts/share-donut";
import { OnboardingActions, OnboardingSteps } from "@/components/layout/onboarding-shell";
import { Button } from "@/components/ui/button";
import { Collapse } from "@/components/ui/collapse";
import { DetailGrid } from "@/components/ui/detail-list";
import { MobileActionBar } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Note } from "@/components/ui/note";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { PendingLinkButton } from "@/components/ui/pending-link-button";
import { Presence } from "@/components/ui/presence";
import { cn } from "@/lib/utils";

import type {
  ProfileDifference,
  ProfileKind,
  ProfileOption,
  ProfileResultData,
} from "../investor-profile";
import { useProfileChoice, type ProfileChoice } from "../use-profile-choice";
import { ChangeTerm } from "./change-term";
import { ProfileComparison } from "./profile-comparison";
import { ProfileEffects } from "./profile-effects";
import { ProfilePicker } from "./profile-picker";
import { TargetDonut, TargetList } from "./target-allocation";

type ProfileResultViewProps = {
  result: ProfileResultData;
  isSaving: boolean;
  error: string | null;
  onContinue: (chosenProfile: ProfileKind | null) => void;
};

/**
 * Resultado do questionário no onboarding: o perfil indicado, a escala para escolher outro (com o
 * termo de troca), a carteira-alvo, as respostas e o que muda no app.
 */
export function ProfileResultView({ result, isSaving, error, onContinue }: ProfileResultViewProps) {
  const choice = useProfileChoice(result.suggested);
  const profile = profileOf(result, choice.current);
  const suggested = profileOf(result, result.suggested);
  const pending = choice.pending && profileOf(result, choice.pending);
  const total = result.answers.length;

  return (
    <>
      <OnboardingSteps current={3} />
      <div className="grid grid-cols-1 gap-5 md:gap-6 lg:grid-cols-3 lg:gap-5">
        <div className="flex animate-fade-up flex-col gap-2 lg:col-span-3">
          <span className="text-13 text-caption">
            Resultado · {total} de {total} respondidas
          </span>
          <h1 className="m-0 font-display text-26 leading-[1.2] font-extrabold tracking-[-0.01em] md:text-30">
            Seu perfil é <span className="text-tucano">{profile.label}</span>
          </h1>
          <ProfileIntro profile={profile} suggested={suggested} choice={choice} />
        </div>
        <div className="animate-fade-up [animation-delay:80ms] lg:col-span-3">
          <ProfilePicker
            profiles={result.profiles}
            current={choice.current}
            viewing={choice.isComparing ? (choice.comparison?.other ?? null) : null}
            suggested={result.suggested}
            onPick={choice.compareWith}
          />
          {choice.comparison && (
            <Collapse open={choice.isComparing} className="pt-5 md:pt-6">
              <ProfileComparison
                base={profileOf(result, choice.comparison.base)}
                other={profileOf(result, choice.comparison.other)}
                differences={differenceOf(result, choice.comparison).differences}
                suggested={result.suggested}
                onChoose={choice.chooseCompared}
                onClose={choice.closeComparison}
              />
            </Collapse>
          )}
        </div>
        <TargetCard profile={profile} />
        <ResultCard title="Suas respostas" className="[animation-delay:240ms]">
          <DetailGrid items={result.answers} />
          <p className="m-0 mt-auto text-12 leading-[1.5] text-caption">
            O perfil vale só para Investimentos. Dá para refazer quando quiser em Meu perfil.
          </p>
        </ResultCard>
        <ResultCard title="O que o perfil muda" className="[animation-delay:320ms]">
          <ProfileEffects effects={profile.effects} />
        </ResultCard>
      </div>
      {error && (
        <Note icon="alert-triangle" tone="warning">
          {error}
        </Note>
      )}
      <ResultActions isSaving={isSaving} onContinue={() => onContinue(choice.override)} />
      <Presence show={pending !== null}>
        {pending && (
          <ChangeTerm
            suggested={suggested}
            chosen={pending}
            isRiskier={
              differenceOf(result, { base: suggested.kind, other: pending.kind }).isRiskier
            }
            onCancel={choice.declineTerm}
            onConfirm={choice.acceptTerm}
          />
        )}
      </Presence>
    </>
  );
}

function ProfileIntro({
  profile,
  suggested,
  choice,
}: {
  profile: ProfileOption;
  suggested: ProfileOption;
  choice: ProfileChoice;
}) {
  if (!choice.override) {
    return (
      <p className="m-0 text-15 leading-[1.55] text-mist">
        {profile.description} Quer ver outro? Toque num perfil abaixo para comparar.
      </p>
    );
  }
  return (
    <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-15 leading-[1.55] text-mist">
      <span>Escolhido por você. O questionário indicou {suggested.label}.</span>
      <button
        type="button"
        onClick={() => choice.compareWith(suggested.kind)}
        className="cursor-pointer border-none bg-transparent p-0 text-14 font-bold text-sand underline underline-offset-4 hover:text-tucano"
      >
        Comparar com o {suggested.label}
      </button>
    </p>
  );
}

function ResultCard({
  title,
  subtitle,
  className,
  children,
}: {
  title: string;
  subtitle?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Panel className={cn("animate-fade-up p-4.5 md:p-5.5 lg:p-5", className)}>
      <PanelHeader title={title} subtitle={subtitle} titleClassName="text-18 tracking-normal" />
      {children}
    </Panel>
  );
}

/** Carteira-alvo do perfil: rosca e percentual de cada classe, sem comparar com a carteira. */
function TargetCard({ profile }: { profile: ProfileOption }) {
  return (
    <ResultCard
      title={`Carteira-alvo ${profile.label}`}
      subtitle="Como o perfil divide a carteira entre as classes"
      className="gap-4 [animation-delay:160ms]"
    >
      <div className="flex flex-col items-center gap-4 md:flex-row md:gap-8 lg:flex-col lg:gap-3">
        <TargetDonut profile={profile} dims={donutSizes.card} />
        <TargetList targets={profile.targets} rowClassName="py-1.5 text-13" />
      </div>
      <p className="m-0 mt-auto flex items-start gap-2 text-12 leading-[1.5] text-mist">
        <Icon name="info" size={16} className="mt-px shrink-0" />
        <span>
          Para comparar com a sua carteira, acesse{" "}
          <strong className="text-sand">Investimentos</strong> depois do cadastro.
        </span>
      </p>
    </ResultCard>
  );
}

/** "Refazer" e "Continuar" (que grava o perfil): barra fixa no celular, rodapé nas outras. */
function ResultActions({ isSaving, onContinue }: { isSaving: boolean; onContinue: () => void }) {
  const restart = (
    <PendingLinkButton href="/onboarding/perfil/1" variant="secondary" size="xl">
      <span>Refazer</span>
    </PendingLinkButton>
  );
  const label = isSaving ? "Salvando…" : "Continuar";
  return (
    <>
      <OnboardingActions>
        {restart}
        <div className="grow" />
        <Button variant="light" size="xl" disabled={isSaving} onClick={onContinue}>
          <span>{label}</span>
        </Button>
      </OnboardingActions>
      <MobileActionBar>
        {restart}
        <Button variant="light" size="xl" disabled={isSaving} onClick={onContinue} className="grow">
          <span>{label}</span>
        </Button>
      </MobileActionBar>
    </>
  );
}

function profileOf(result: ProfileResultData, kind: ProfileKind): ProfileOption {
  const profile = result.profiles.find((item) => item.kind === kind);
  if (!profile) throw new Error(`Perfil fora da resposta: ${kind}`);
  return profile;
}

function differenceOf(
  result: ProfileResultData,
  { base, other }: { base: ProfileKind; other: ProfileKind },
): ProfileDifference {
  const difference = result.comparisons.find((item) => item.from === base && item.to === other);
  if (!difference) throw new Error(`Comparação fora da resposta: ${base} e ${other}`);
  return difference;
}
