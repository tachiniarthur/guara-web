"use client";

import Link from "next/link";
import { useState } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus } from "@/components/states/skeleton";
import { ErrorBlock, StateBlock } from "@/components/states/state-block";
import { StatusToast } from "@/components/states/status-toast";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { filterChipClass } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import type { SavedSimulation } from "@/stores/saved-simulations";

import { getSimulator, type SimulationKind } from "../simulators";
import { useSavedSimulationList } from "../use-saved-simulation-list";

type Filter = SimulationKind | "all";

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "retirement", label: "Aposentadoria" },
  { id: "goal", label: "Objetivo" },
  { id: "spending_cut", label: "Corte de gasto" },
];

/** Simulações salvas, na conta e neste navegador. */
export function SavedSimulationsScreen() {
  const list = useSavedSimulationList();
  const count = list.items.length;
  return (
    <Page
      padding="detail"
      zoom={1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title="Simulações salvas" back="/simulador" balanced />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Simulador", href: "/simulador" }, { label: "Simulações salvas" }]}
      />
      <DetailHeader
        title="Simulações salvas"
        subtitle={
          list.isPending ? "Carregando…" : `${count} ${count === 1 ? "simulação" : "simulações"}`
        }
        actions={
          <ButtonLink href="/simulador" variant="secondary" size="sm" className="hidden @desk:flex">
            <Icon name="trending-up" size={18} />
            <span>Abrir o simulador</span>
          </ButtonLink>
        }
      />
      <SavedSimulationsContent {...list} />
      {list.lastRemoved && (
        <RemovedToast
          key={list.lastRemoved.id}
          name={list.lastRemoved.name}
          onUndo={list.undoRemove}
        />
      )}
      {list.deleteError && (
        <StatusToast
          tone="error"
          icon="alert-triangle"
          title="Não deu para excluir"
          position="bottom"
        >
          {list.deleteError}
        </StatusToast>
      )}
    </Page>
  );
}

function SavedSimulationsContent({
  items,
  isPending,
  isOutsidePlan,
  hasFailed,
  remove,
}: ReturnType<typeof useSavedSimulationList>) {
  const [filter, setFilter] = useState<Filter>("all");
  if (hasFailed) return <ErrorBlock />;
  if (isPending) return <LoadingStatus />;
  if (items.length === 0) return isOutsidePlan ? <OutsidePlanBlock /> : <EmptyBlock />;

  const visible = items.filter((item) => filter === "all" || item.kind === filter);
  return (
    <>
      <KindFilter current={filter} onChange={setFilter} />
      {visible.length === 0 ? (
        <p className="m-0 text-15 text-mist">Nenhuma simulação salva desse tipo.</p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0 @desk:grid @desk:grid-cols-2 @desk:gap-4">
          {visible.map((item) => (
            <SavedSimulationRow key={item.id} simulation={item} onRemove={() => remove(item)} />
          ))}
        </ul>
      )}
      <p className="m-0 text-13 leading-[1.55] text-caption">
        Cada simulação guarda o resultado do dia em que foi salva. Ao abrir, o simulador começa com
        os seus números de hoje.
      </p>
    </>
  );
}

function KindFilter({
  current,
  onChange,
}: {
  current: Filter;
  onChange: (filter: Filter) => void;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        role="group"
        aria-label="Tipo de simulação"
        className="-mr-4 flex gap-2 overflow-hidden @tab:mr-0 @tab:flex-wrap @tab:overflow-visible"
      >
        {FILTERS.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={id === current}
            onClick={() => onChange(id)}
            className={filterChipClass(id === current)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

function EmptyBlock() {
  return (
    <div className="flex min-h-62 flex-col rounded-bubble border border-line bg-card px-4 py-3.5 @desk:min-h-75">
      <StateBlock
        icon="sliders"
        title="Nenhuma simulação salva"
        action={
          <ButtonLink href="/simulador" variant="forest" size="md" className="text-15">
            <span>Abrir o simulador</span>
          </ButtonLink>
        }
      >
        Simule aposentadoria, um objetivo ou um corte de gasto e salve para comparar depois.
      </StateBlock>
    </div>
  );
}

function OutsidePlanBlock() {
  return (
    <div className="flex min-h-62 flex-col rounded-bubble border border-line bg-card px-4 py-3.5 @desk:min-h-75">
      <StateBlock
        icon="lock"
        title="Guardar simulações faz parte de outro plano"
        action={
          <ButtonLink href="/perfil/planos" variant="forest" size="md" className="text-15">
            <span>Ver planos</span>
          </ButtonLink>
        }
      >
        O simulador continua disponível para você.
      </StateBlock>
    </div>
  );
}

function SavedSimulationRow({
  simulation,
  onRemove,
}: {
  simulation: SavedSimulation;
  onRemove: () => void;
}) {
  const { icon, href } = getSimulator(simulation.kind);
  return (
    <li className="flex items-center gap-3 rounded-bubble border border-line bg-card px-4 py-3.5">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-arara-bg text-arara"
      >
        <Icon name={icon} size={20} />
      </span>
      <Link
        href={href}
        className="flex min-w-0 grow flex-col leading-[1.35] text-sand no-underline"
      >
        <span className="text-12 font-bold tracking-[.06em] text-caption uppercase">
          {simulation.kindLabel}
        </span>
        <strong className="text-16">{simulation.name}</strong>
        <span className="text-13 text-mist">
          <strong className="text-sand">{simulation.value}</strong>
          {` · ${simulation.summary}`}
        </span>
        <span className="text-12 text-caption">{simulation.savedLabel}</span>
      </Link>
      <IconButton icon="trash" label={`Excluir simulação ${simulation.name}`} onClick={onRemove} />
    </li>
  );
}

function RemovedToast({ name, onUndo }: { name: string; onUndo: () => void }) {
  return (
    <StatusToast
      tone="neutral"
      icon="trash"
      title={`“${name}” excluída`}
      position="bottom"
      action={
        <button
          type="button"
          onClick={onUndo}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-line-strong bg-card px-4.5 text-14 font-bold whitespace-nowrap text-sand hover:bg-shade"
        >
          <Icon name="retry" size={18} />
          <span>Desfazer</span>
        </button>
      }
    >
      Dá para desfazer por 10 segundos.
    </StatusToast>
  );
}
