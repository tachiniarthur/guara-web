"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import { donutSizes } from "@/components/charts/share-donut";
import { LoadingStatus } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { Button, ButtonLink } from "@/components/ui/button";
import { DetailGrid } from "@/components/ui/detail-list";
import { MobileActionBar } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Note } from "@/components/ui/note";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { TextParts } from "@/components/ui/text-parts";
import { useProfileAnswers } from "@/stores/profile-answers";

import {
  saveProfileErrorMessage,
  useSaveProfile,
  type ProfileOption,
  type ProfileResultData,
} from "../investor-profile";
import { useResultData } from "../use-result-data";
import { CompareProfilesLink } from "./compare-profiles-link";
import { ProfileEffects } from "./profile-effects";
import { ProfileLevels } from "./profile-levels";
import { QuestionProgress } from "./question-progress";
import { RequireEarlierAnswers } from "./require-earlier-answers";
import { TargetDonut, TargetList } from "./target-allocation";

/** Resultado do "Refazer perfil", comparado com o perfil de hoje. "Salvar perfil" grava. */
export function RedoResult() {
  const router = useRouter();
  const data = useResultData("refazer");
  const save = useSaveProfile();
  const markSaved = useForgetAnswersAfterSave();

  if (data.status === "error") return <ErrorBlock />;
  if (data.status === "loading") {
    return (
      <>
        {data.questionCount !== null && (
          <RequireEarlierAnswers before={data.questionCount + 1} scope="refazer" />
        )}
        <LoadingStatus />
      </>
    );
  }

  const { questionnaire, answers, result } = data;
  const profile = result.profiles.find((item) => item.kind === result.suggested);
  if (!profile) return <ErrorBlock />;

  function saveProfile() {
    save.mutate(
      { version: questionnaire.version, answers, chosenProfile: null },
      {
        onSuccess: () => {
          markSaved();
          router.push("/perfil");
        },
      },
    );
  }

  return (
    <>
      <ResultPanels result={result} profile={profile} />
      {save.error && (
        <Note icon="alert-triangle" tone="warning">
          {saveProfileErrorMessage(save.error)}
        </Note>
      )}
      <ResultActions isSaving={save.isPending} onSave={saveProfile} />
    </>
  );
}

/**
 * Esquece as respostas ao sair da tela depois de salvar, para o próximo "Refazer" começar vazio.
 * Antes de sair não pode: sem respostas, a própria tela voltaria para a primeira pergunta.
 */
function useForgetAnswersAfterSave(): () => void {
  const isSaved = useRef(false);
  const reset = useProfileAnswers((state) => state.reset);
  useEffect(
    () => () => {
      if (isSaved.current) reset("refazer");
    },
    [reset],
  );
  return () => {
    isSaved.current = true;
  };
}

/** Uma coluna no celular e no tablet; no desktop, o alvo fica ao lado do resto. */
function ResultPanels({ result, profile }: { result: ProfileResultData; profile: ProfileOption }) {
  const total = result.answers.length;
  return (
    <div className="flex flex-col gap-5 @desk:grid @desk:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      <div className="contents @desk:flex @desk:min-w-0 @desk:flex-col @desk:gap-5">
        <QuestionProgress
          label={`${total} de ${total} respondidas`}
          done={total}
          total={total}
          className="@tab:hidden"
        />
        <section className="contents @desk:flex @desk:flex-col @desk:gap-4.5 @desk:rounded-card @desk:border @desk:border-line @desk:bg-card @desk:p-6">
          <div className="flex flex-col gap-2.5">
            <span className="text-13 text-caption">Resultado</span>
            <h1 className="m-0 font-display text-26 leading-[1.2] font-extrabold tracking-[-0.01em] @tab:text-30 @desk:text-32">
              Seu perfil é <span className="text-tucano">{profile.label}</span>
            </h1>
            <p className="m-0 text-15 leading-[1.55] text-mist">{profile.description}</p>
          </div>
          <ProfileLevels profiles={result.profiles} current={profile.kind} />
          <ChangeNote change={result.change} />
        </section>
        <Panel className="order-2 @desk:order-none @desk:p-6">
          <PanelHeader
            title="Suas respostas"
            titleClassName="text-16 tracking-normal @desk:text-18"
          />
          <DetailGrid items={result.answers} />
        </Panel>
        <Panel className="hidden grow p-6 @desk:flex">
          <PanelHeader
            title="O que o perfil muda no app"
            titleClassName="text-18 tracking-normal"
          />
          <ProfileEffects effects={profile.effects} />
        </Panel>
      </div>
      <TargetPanel profile={profile} profileCount={result.profiles.length} />
    </div>
  );
}

/** "Antes: Moderado… Agora: Arrojado." e o que muda ao salvar. */
function ChangeNote({ change }: { change: ProfileResultData["change"] }) {
  return (
    <Note
      icon={change.isSameProfile ? "check" : "info"}
      tone="info"
      className={change.isSameProfile ? "bg-folha-bg" : undefined}
      iconClassName={change.isSameProfile ? "text-folha" : undefined}
    >
      <TextParts parts={change.message} />
    </Note>
  );
}

function TargetPanel({ profile, profileCount }: { profile: ProfileOption; profileCount: number }) {
  return (
    <Panel className="order-1 gap-4 @desk:order-none @desk:p-6">
      <PanelHeader
        title="Como o perfil divide a carteira"
        subtitle={`Carteira-alvo do perfil ${profile.label} em ${profile.targets.length} classes`}
        titleClassName="text-18 tracking-normal @tab:text-20"
      />
      <div className="flex flex-col items-center gap-4 @tab:flex-row @tab:gap-8">
        <div className="@tab:hidden">
          <TargetDonut profile={profile} dims={donutSizes.result} />
        </div>
        <div className="hidden @tab:block @desk:hidden">
          <TargetDonut profile={profile} dims={donutSizes.md} />
        </div>
        <div className="hidden @desk:block">
          <TargetDonut profile={profile} dims={donutSizes.xl} />
        </div>
        <TargetList targets={profile.targets} />
      </div>
      <CompareProfilesLink count={profileCount} />
    </Panel>
  );
}

function ResultActions({ isSaving, onSave }: { isSaving: boolean; onSave: () => void }) {
  const label = isSaving ? "Salvando…" : "Salvar perfil";
  return (
    <>
      <div className="hidden flex-wrap items-center justify-end gap-2.5 @tab:flex">
        <ButtonLink href="/perfil" variant="ghost" className="text-15">
          <span>Cancelar</span>
        </ButtonLink>
        <ButtonLink href="/perfil/investidor" variant="secondary" className="text-15">
          <span>Refazer</span>
        </ButtonLink>
        <Button variant="primary" className="text-15" disabled={isSaving} onClick={onSave}>
          <Icon name="check" size={18} />
          <span>{label}</span>
        </Button>
      </div>
      <MobileActionBar className="items-center">
        <ButtonLink href="/perfil/investidor" variant="secondary" size="xl">
          <span>Refazer</span>
        </ButtonLink>
        <Button variant="primary" size="xl" className="grow" disabled={isSaving} onClick={onSave}>
          <Icon name="check" size={18} />
          <span>{label}</span>
        </Button>
      </MobileActionBar>
    </>
  );
}
