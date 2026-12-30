"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus, Skeleton } from "@/components/states/skeleton";
import { ErrorBlock, StateBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button, ButtonLink } from "@/components/ui/button";
import { DetailList } from "@/components/ui/detail-list";
import { MobileActionBar, RadioCard } from "@/components/ui/form";
import { Icon } from "@/components/ui/icon";
import { Note } from "@/components/ui/note";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { Tag } from "@/components/ui/tag";
import { useSession } from "@/features/acesso/session";

import { PLACEHOLDER_DUPLICATE_PAIR } from "../investments-placeholders";
import {
  useDuplicatesScreen,
  useResolveDuplicate,
  type DuplicatePair,
  type DuplicateResolution,
  type DuplicateSide,
} from "../positions-screen";

const RESOLUTIONS: { value: DuplicateResolution; title: string; description: string }[] = [
  {
    value: "remove",
    title: "Excluir o cadastro manual",
    description: "É o mesmo dinheiro. Fica só o que chega do Open Finance, atualizado sozinho.",
  },
  {
    value: "keep_separate",
    title: "Manter separados",
    description:
      "São investimentos diferentes. Os dois continuam na carteira e não perguntamos de novo.",
  },
];

const PORTFOLIO_HREF = "/investimentos";

/** Investimento duplicado: cadastro manual igual a uma posição do Open Finance. */
export function DuplicatesScreen() {
  const router = useRouter();
  const { live } = useSession();
  const { data, error } = useDuplicatesScreen({ enabled: live });
  const hasFailed = !live || error !== null;
  const resolveDuplicate = useResolveDuplicate();
  const pair = data?.pairs[0];

  function resolve(resolution: DuplicateResolution) {
    if (!pair) return;
    const isLast = data.pairs.length === 1;
    resolveDuplicate.mutate(
      { manualId: pair.manualId, resolution },
      { onSuccess: () => isLast && router.push(PORTFOLIO_HREF) },
    );
  }

  return (
    <Page
      padding="form"
      zoom={1.4}
      paddingClassName="pt-2 pb-30 lg:pb-12"
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title="Investimento duplicado" close={PORTFOLIO_HREF} balanced />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Investimentos", href: PORTFOLIO_HREF }, { label: "Duplicidade" }]}
      />
      <DetailHeader
        title="Investimento duplicado"
        subtitle={
          pair &&
          (data.pairs.length > 1
            ? `${pair.manual.name} · 1 de ${data.pairs.length}`
            : pair.manual.name)
        }
      />
      {!hasFailed && !data && <LoadingStatus />}
      {hasFailed ? (
        <ErrorBlock />
      ) : data && !pair ? (
        <NothingDuplicated />
      ) : (
        <Skeleton active={!data}>
          {/* Um par por vez: ao confirmar, a lista recarrega e o próximo começa do zero. */}
          <DuplicateChoice
            key={pair?.manualId}
            pair={pair ?? PLACEHOLDER_DUPLICATE_PAIR}
            isSaving={resolveDuplicate.isPending}
            hasFailed={resolveDuplicate.isError}
            onConfirm={resolve}
          />
        </Skeleton>
      )}
    </Page>
  );
}

function NothingDuplicated() {
  return (
    <StateBlock
      icon="check"
      title="Nada duplicado"
      action={
        <ButtonLink href={PORTFOLIO_HREF} variant="secondary" size="md" className="text-15">
          <span>Voltar para Investimentos</span>
        </ButtonLink>
      }
    >
      Nenhum cadastro manual repete um investimento que chega pelo Open Finance.
    </StateBlock>
  );
}

/** Os dois lados do par e o que fazer com eles. Nada muda até confirmar. */
function DuplicateChoice({
  pair,
  isSaving,
  hasFailed,
  onConfirm,
}: {
  pair: DuplicatePair;
  isSaving: boolean;
  hasFailed: boolean;
  onConfirm: (resolution: DuplicateResolution) => void;
}) {
  const [resolution, setResolution] = useState<DuplicateResolution>("remove");
  const confirm = () => onConfirm(resolution);
  return (
    <>
      <p className="m-0 text-15 leading-[1.55] text-mist @desk:text-16">
        O mesmo investimento chegou pelo Open Finance e também está no seu cadastro manual. Se for o
        mesmo dinheiro, a carteira conta duas vezes. Escolha o que fazer; nada muda até você
        confirmar.
      </p>
      <div className="grid grid-cols-1 items-stretch gap-4 @tab:grid-cols-2 @tab:gap-y-5 @desk:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.4fr)] @desk:gap-5">
        <SourceCard origin="open_finance" position={pair.openFinance} />
        <SourceCard origin="manual" position={pair.manual} />
        <ResolutionCard value={resolution} onChange={setResolution} />
      </div>
      <Note icon="info-lg" tone="info" className="bg-arara-bg" iconClassName="text-arara">
        Enquanto você não decide, os dois contam no total da carteira.
      </Note>
      {hasFailed && (
        <Note icon="alert-triangle" tone="warning">
          Não deu para salvar a escolha. Tente de novo em instantes.
        </Note>
      )}
      <div className="hidden flex-wrap items-center justify-end gap-2.5 @tab:flex">
        <ButtonLink href={PORTFOLIO_HREF} variant="ghost" className="text-15">
          <span>Decidir depois</span>
        </ButtonLink>
        <Button variant="primary" className="text-15" disabled={isSaving} onClick={confirm}>
          <ConfirmLabel isSaving={isSaving} />
        </Button>
      </div>
      <MobileActionBar className="items-center">
        <ButtonLink href={PORTFOLIO_HREF} variant="ghost" size="xl">
          <span>Depois</span>
        </ButtonLink>
        <Button variant="primary" size="xl" className="grow" disabled={isSaving} onClick={confirm}>
          <ConfirmLabel isSaving={isSaving} />
        </Button>
      </MobileActionBar>
    </>
  );
}

function ConfirmLabel({ isSaving }: { isSaving: boolean }) {
  return (
    <>
      <Icon name="check" size={18} />
      <span>{isSaving ? "Salvando…" : "Confirmar"}</span>
    </>
  );
}

function SourceCard({
  origin,
  position,
}: {
  origin: "open_finance" | "manual";
  position: DuplicateSide;
}) {
  const isOpenFinance = origin === "open_finance";
  return (
    <Panel className="gap-2.5">
      <div className="flex items-center gap-2.5">
        <Tag tone={isOpenFinance ? "arara" : "neutral"} status>
          <Icon name={isOpenFinance ? "bank" : "edit"} size={14} strokeWidth={2} />
          {isOpenFinance ? "Open Finance" : "Cadastro manual"}
        </Tag>
      </div>
      <strong className="font-display text-20">{position.name}</strong>
      <DetailList items={position.details} />
    </Panel>
  );
}

/** No celular, a escolha fica solta na página; a partir do tablet, num card. */
function ResolutionCard({
  value,
  onChange,
}: {
  value: DuplicateResolution;
  onChange: (resolution: DuplicateResolution) => void;
}) {
  return (
    <div className="flex flex-col gap-4 @tab:col-span-2 @tab:gap-3.5 @tab:rounded-card @tab:border @tab:border-line @tab:bg-card @tab:p-6 @desk:col-span-1">
      <PanelHeader title="O que fazer?" titleClassName="text-18 tracking-normal @tab:text-20" />
      <fieldset
        aria-label="O que fazer?"
        className="m-0 flex min-w-0 flex-col gap-2.5 border-none p-0"
      >
        {RESOLUTIONS.map(({ value: option, title, description }) => (
          <RadioCard
            key={option}
            name="duplicidade"
            value={option}
            title={title}
            description={description}
            checked={value === option}
            onChange={() => onChange(option)}
          />
        ))}
      </fieldset>
    </div>
  );
}
