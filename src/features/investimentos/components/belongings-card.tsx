"use client";

import Link from "next/link";

import { CardAction, CardBody, CardNote } from "@/components/states/screen-state-context";
import { Icon } from "@/components/ui/icon";
import { Panel, PanelHeader, panelLinkClass } from "@/components/ui/panel";

import type { BelongingRow } from "../investments-screen";

const KIND_ICONS = { real_estate: "home", vehicle: "car" } as const;
const ADD_HREF = "/investimentos/novo";

type BelongingsCardProps = {
  belongings: BelongingRow[];
  /** O que os bens somam no patrimônio (já sem as dívidas). */
  total: string;
  compact?: boolean;
};

/** Imóveis e veículos (entram no patrimônio, fora da alocação). */
export function BelongingsCard({ belongings, total, compact }: BelongingsCardProps) {
  if (compact) {
    return (
      <Panel className="gap-2 p-4">
        <PanelHeader
          title="Imóveis e veículos"
          subtitle={<CardNote numbers>Somam {total} no patrimônio</CardNote>}
          titleClassName="text-18 tracking-normal"
          action={
            <CardAction>
              <Link href={ADD_HREF} aria-label="Adicionar bem" className={panelLinkClass}>
                Novo
                <Icon name="plus" size={16} />
              </Link>
            </CardAction>
          }
        />
        <CardBody className="grow gap-2">
          <BelongingList belongings={belongings} compact />
          <p className="m-0 text-13 leading-normal text-mist">
            Bens não entram na alocação do seu perfil. Imóveis e veículos valem o que você informar.
          </p>
        </CardBody>
      </Panel>
    );
  }
  return (
    <Panel className="gap-3">
      <PanelHeader
        title="Imóveis e veículos"
        subtitle={<CardNote numbers>Somam {total} · entram no patrimônio total</CardNote>}
        action={
          <CardAction>
            <Link
              href={ADD_HREF}
              className="inline-flex h-[2.625rem] shrink-0 items-center gap-1.5 rounded-full border border-line-strong px-3.5 text-13 font-bold whitespace-nowrap text-sand no-underline"
            >
              <Icon name="plus" size={16} />
              Adicionar bem
            </Link>
          </CardAction>
        }
      />
      <CardBody className="grow gap-3">
        <BelongingList belongings={belongings} />
        <p className="m-0 text-13 leading-normal text-mist">
          Bens não entram na alocação do seu perfil de investidor. Imóveis e veículos valem o que
          você informar; atualize o valor quando ele mudar.
        </p>
      </CardBody>
    </Panel>
  );
}

function BelongingList({ belongings, compact }: { belongings: BelongingRow[]; compact?: boolean }) {
  if (belongings.length === 0) {
    return (
      <p className="m-0 py-2 text-14 text-mist">
        Nenhum imóvel ou veículo cadastrado. Eles entram no patrimônio total, fora da alocação.
      </p>
    );
  }
  const Row = compact ? CompactBelongingRow : WideBelongingRow;
  return (
    <ul className="m-0 list-none p-0">
      {belongings.map((belonging) => (
        <li key={belonging.id} className="border-b border-line">
          <Row belonging={belonging} />
        </li>
      ))}
    </ul>
  );
}

function CompactBelongingRow({ belonging }: { belonging: BelongingRow }) {
  return (
    <Link
      href={belongingHref(belonging)}
      className="flex items-start gap-3 py-3 text-sand no-underline"
    >
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-shade text-tucano"
      >
        <Icon name={KIND_ICONS[belonging.kind]} />
      </span>
      <span className="flex min-w-0 grow flex-col gap-0.5 leading-[1.35]">
        <span className="flex items-baseline justify-between gap-2">
          <strong className="min-w-0 text-15">{belonging.name}</strong>
          <strong className="text-15 whitespace-nowrap tabular-nums">
            {belonging.value.formatted}
          </strong>
        </span>
        <span className="text-13 text-mist">{belonging.shortDetail}</span>
        <span className="text-12 text-caption">{belonging.shortSource}</span>
      </span>
    </Link>
  );
}

function WideBelongingRow({ belonging }: { belonging: BelongingRow }) {
  return (
    <Link
      href={belongingHref(belonging)}
      className="flex items-center gap-3.5 py-3 text-sand no-underline"
    >
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-shade text-tucano"
      >
        <Icon name={KIND_ICONS[belonging.kind]} />
      </span>
      <span className="flex min-w-0 grow flex-col leading-[1.35]">
        <strong className="text-15">{belonging.name}</strong>
        <span className="text-12 text-caption">{belonging.detail}</span>
      </span>
      <span className="flex flex-col items-end text-right leading-[1.35]">
        <strong className="text-15 whitespace-nowrap tabular-nums">
          {belonging.value.formatted}
        </strong>
        <span className="text-12 text-caption">{belonging.source}</span>
        <span className="text-12 text-mist">{belonging.debtLabel}</span>
      </span>
    </Link>
  );
}

function belongingHref({ id }: BelongingRow): string {
  return `/investimentos/bens/${id}`;
}
