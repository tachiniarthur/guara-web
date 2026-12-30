"use client";

import { donutSizes } from "@/components/charts/share-donut";
import { OpenChat } from "@/components/chat/open-chat";
import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink, buttonVariants } from "@/components/ui/button";
import { GuaraTip } from "@/components/ui/guara-tip";
import { IconButtonLink } from "@/components/ui/icon-button";
import { MataCard } from "@/components/ui/mata-card";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { useSession } from "@/features/acesso/session";
import { cn } from "@/lib/utils";

import { PLACEHOLDER_ALLOCATION } from "../allocation-placeholders";
import { useAllocationScreen, type AllocationView } from "../allocation-screen";
import { AllocationTiles } from "./allocation-tiles";
import { AllocationVsTarget, ClassLegend } from "./allocation-vs-target";
import { ClassBarHeading, ClassBarList } from "./class-bar-list";
import { ClassGapList, ClassMessages } from "./class-gap-list";
import { OffTargetSummary } from "./off-target-summary";

const PROFILES_HREF = "/investimentos/alocacao/perfis";
const PROFILE_HREF = "/perfil/investidor";
const panelTitleClass = "text-18 tracking-normal";

/** Alocação: a carteira nas quatro classes da API contra o alvo do perfil de investidor. */
export function AllocationOverviewScreen() {
  const { live } = useSession();
  const { data, error } = useAllocationScreen({ enabled: live });
  const hasFailed = !live || error !== null;
  const isLoading = !hasFailed && !data;
  const profile = data?.profile;
  const profileAction = profile ? "Mudar perfil" : "Definir perfil";

  return (
    <Page
      padding="detail"
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={
        <MobileHeader
          title="Alocação"
          subtitle={data && (profile ? `Perfil ${profile.label}` : "Sem perfil definido")}
          back="/investimentos"
          actions={<IconButtonLink href={PROFILE_HREF} icon="user" label={profileAction} />}
        />
      }
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Investimentos", href: "/investimentos" }, { label: "Alocação" }]}
      />
      {isLoading && <LoadingStatus />}
      <Skeleton active={isLoading}>
        <DetailHeader
          title="Alocação"
          subtitle={
            profile
              ? `Carteira-alvo do perfil ${profile.label} em 4 classes`
              : "Sua carteira em 4 classes"
          }
          actions={
            <>
              <ButtonLink href={PROFILES_HREF} variant="secondary" className="text-15">
                <span>Comparar os perfis</span>
              </ButtonLink>
              <ButtonLink href={PROFILE_HREF} variant="ghost" className="text-15">
                <span>{profileAction}</span>
              </ButtonLink>
            </>
          }
        />
      </Skeleton>
      {hasFailed ? (
        <ErrorBlock />
      ) : (
        <Skeleton active={isLoading}>
          <AllocationBlocks allocation={data ?? PLACEHOLDER_ALLOCATION} />
        </Skeleton>
      )}
      <ButtonLink href={PROFILES_HREF} variant="secondary" size="lg" block className="@tab:hidden">
        <span>Comparar os perfis</span>
      </ButtonLink>
    </Page>
  );
}

/** Os mesmos blocos, numa ordem para cada tamanho de tela. */
function AllocationBlocks({ allocation }: { allocation: AllocationView }) {
  return (
    <>
      <div className="flex flex-col gap-4 @tab:hidden">
        <AllocationHeroCard allocation={allocation} />
        <OffTargetSummary allocation={allocation} />
        <UnvaluedNote text={allocation.unvaluedNote} />
        <VersusPanel allocation={allocation} compact />
        <ClassesPanel allocation={allocation} compact />
        <GapPanel allocation={allocation} layout="stacked" />
        <ChatTip allocation={allocation} />
      </div>

      <div className="hidden flex-col gap-5 @tab:flex @desk:hidden">
        <AllocationTiles allocation={allocation} />
        <OffTargetSummary allocation={allocation} />
        <UnvaluedNote text={allocation.unvaluedNote} />
        <div className="grid grid-cols-2 items-stretch gap-4">
          <div className="flex min-w-0 flex-col gap-5">
            <VersusPanel allocation={allocation} />
            <ChatTip allocation={allocation} className="grow" />
          </div>
          <GapPanel allocation={allocation} layout="stacked" />
        </div>
        <ClassesPanel allocation={allocation} />
      </div>

      <div className="hidden flex-col gap-6 @desk:flex">
        <AllocationTiles allocation={allocation} large />
        <UnvaluedNote text={allocation.unvaluedNote} />
        <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-stretch gap-5">
          <ClassesPanel allocation={allocation} />
          <div className="flex min-w-0 flex-col gap-5">
            <VersusPanel allocation={allocation} />
            <ChatTip allocation={allocation} />
            <GapPanel allocation={allocation} layout="side" className="grow" />
          </div>
        </div>
      </div>
    </>
  );
}

/** Topo do celular: o perfil, o total e quantas classes estão fora do alvo. */
function AllocationHeroCard({
  allocation: { profile, total, offTarget },
}: {
  allocation: AllocationView;
}) {
  return (
    <MataCard>
      <span className="text-14 text-[#C5D8CB]">
        {profile ? `Perfil ${profile.label}` : "Sem perfil"} · {total.formatted} investidos
      </span>
      {profile ? (
        <span className="font-display text-30 leading-[1.1] font-extrabold tracking-[-0.01em] tabular-nums">
          {offTarget.countLabel}
          <span className="text-16 font-medium text-mist"> fora do alvo</span>
        </span>
      ) : (
        <span className="text-16 text-[#E4EEE6]">
          Responda o perfil de investidor para comparar com um alvo.
        </span>
      )}
    </MataCard>
  );
}

function UnvaluedNote({ text }: { text: string | null }) {
  return text && <p className="m-0 text-13 text-caption">{text}</p>;
}

function VersusPanel({ allocation, compact }: { allocation: AllocationView; compact?: boolean }) {
  return (
    <Panel className={compact ? "p-4.5" : "p-5.5"}>
      <PanelHeader
        title={allocation.profile ? "Sua carteira × alvo" : "Sua carteira"}
        subtitle="Imóveis e veículos não entram na conta"
        titleClassName={panelTitleClass}
      />
      <AllocationVsTarget allocation={allocation} dims={compact ? donutSizes.sm : donutSizes.md} />
      <ClassLegend classes={allocation.classes} />
    </Panel>
  );
}

function ClassesPanel({ allocation, compact }: { allocation: AllocationView; compact?: boolean }) {
  return (
    <Panel className={cn("gap-2", compact ? "p-4.5" : "p-5.5")}>
      <ClassBarHeading hasTarget={allocation.profile !== null} />
      <ClassBarList allocation={allocation} stacked={compact} />
      <ClassMessages classes={allocation.classes} />
    </Panel>
  );
}

/** Sem perfil não há alvo: não há distância para mostrar. */
function GapPanel({
  allocation: { profile, total, classes },
  layout,
  className,
}: {
  allocation: AllocationView;
  layout: "stacked" | "side";
  className?: string;
}) {
  if (!profile) return null;
  return (
    <Panel className={cn("p-5.5", className)}>
      <PanelHeader
        title="Quanto falta para o alvo"
        subtitle={`Em reais, sobre ${total.formatted} investidos`}
        titleClassName={panelTitleClass}
      />
      <ClassGapList classes={classes} layout={layout} />
      <p className="m-0 text-13 leading-[1.55] text-caption">
        É só a distância até o alvo. O Guará não compra nem vende nada; você decide se e como
        ajustar.
      </p>
    </Panel>
  );
}

/** Atalho para conversar sobre a carteira (só com perfil: sem alvo, não há o que comparar). */
function ChatTip({
  allocation: { profile },
  className,
}: {
  allocation: AllocationView;
  className?: string;
}) {
  if (!profile) return null;
  return (
    <GuaraTip
      named
      className={className}
      action={
        <OpenChat
          question="Como está minha carteira em relação ao meu perfil?"
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          <span>Conversar com o Guará</span>
        </OpenChat>
      }
    >
      Quer entender a diferença entre a sua carteira e o alvo do perfil {profile.label}? Posso
      explicar classe por classe, com os seus números.
    </GuaraTip>
  );
}
