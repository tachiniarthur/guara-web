"use client";

import { useSearchParams } from "next/navigation";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { MobileActionBar } from "@/components/ui/form";
import { Note } from "@/components/ui/note";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { useSession } from "@/lib/session";

import { useQuestionnaire, type CurrentProfile, type Questionnaire } from "../investor-profile";
import { CompareProfilesLink } from "./compare-profiles-link";
import { ProfileLevels } from "./profile-levels";
import { QuestionContinue } from "./question-continue";
import { QuestionFields } from "./question-fields";
import { QuestionProgress } from "./question-progress";
import { TargetList } from "./target-allocation";

/** A pergunta pedida no endereço (`?pergunta=2`). Precisa de um `Suspense` em volta. */
export function RedoQuestionFromAddress() {
  const asked = Number(useSearchParams().get("pergunta"));
  return <RedoQuestionScreen asked={Number.isInteger(asked) ? asked : 1} />;
}

/** Refazer o perfil de investidor, uma pergunta por vez. */
export function RedoQuestionScreen({ asked }: { asked: number }) {
  const { live } = useSession();
  const { data, isLoadingError } = useQuestionnaire({ enabled: live });
  const total = data?.questions.length ?? 1;
  const number = Math.min(Math.max(asked, 1), total);
  const question = data?.questions[number - 1];
  const next =
    number === total ? "/perfil/investidor/resultado" : `/perfil/investidor?pergunta=${number + 1}`;
  const hasFailed = !live || isLoadingError;
  const subtitle = data && currentProfileLabel(data.current);

  return (
    <Page
      padding="form"
      zoom={1.4}
      paddingClassName="pt-2 pb-30 lg:pb-12"
      className="gap-5.5 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title="Refazer perfil" subtitle={subtitle} close="/perfil" balanced />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Meu perfil", href: "/perfil" }, { label: "Refazer perfil" }]}
      />
      <DetailHeader title="Refazer perfil de investidor" subtitle={subtitle} />

      {hasFailed && <ErrorBlock />}
      {!hasFailed && !question && <LoadingStatus />}
      {!hasFailed && data && question && (
        // No desktop, o perfil de hoje fica ao lado da pergunta.
        <div className="flex flex-col gap-5.5 @tab:gap-5 @desk:grid @desk:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <section className="contents @tab:flex @tab:flex-col @tab:gap-5.5 @tab:rounded-card @tab:border @tab:border-line @tab:bg-card @tab:p-6 @desk:p-7">
            <QuestionProgress
              label={`Pergunta ${number} de ${total}`}
              done={number}
              total={total}
            />
            <QuestionFields
              question={question}
              number={number}
              scope="refazer"
              kicker={`Mesmas ${total} perguntas do início · leva 2 minutos`}
              legendClassName="@desk:text-26"
            />
          </section>
          {data.current && <CurrentProfileAside current={data.current} profiles={data.profiles} />}
        </div>
      )}

      <div className="hidden flex-wrap items-center justify-end gap-2.5 @tab:flex">
        <ButtonLink href="/perfil" variant="ghost" className="text-15">
          <span>Cancelar</span>
        </ButtonLink>
        {question && <QuestionContinue scope="refazer" number={number} href={next} size="md" />}
      </div>
      {question && (
        <MobileActionBar>
          <QuestionContinue scope="refazer" number={number} href={next} className="grow" />
        </MobileActionBar>
      )}
    </Page>
  );
}

/** O aviso de que nada muda até salvar e, só no desktop, o perfil de hoje. */
function CurrentProfileAside({
  current,
  profiles,
}: {
  current: CurrentProfile;
  profiles: Questionnaire["profiles"];
}) {
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <Note icon="info-lg" tone="info">
        Enquanto você não salvar, o perfil {current.label} continua valendo.
      </Note>
      <Panel className="hidden grow gap-4 p-6 @desk:flex">
        <PanelHeader
          title="Seu perfil hoje"
          subtitle={`Respondido em ${current.answeredOn}`}
          titleClassName="tracking-normal"
        />
        <ProfileLevels profiles={profiles} current={current.kind} />
        <TargetList targets={current.targets} />
        <CompareProfilesLink count={profiles.length} className="mt-auto" />
      </Panel>
    </div>
  );
}

const currentProfileLabel = (current: CurrentProfile | null) =>
  current ? `Seu perfil atual: ${current.label}` : "Você ainda não tem perfil salvo";
