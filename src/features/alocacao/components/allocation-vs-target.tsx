"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { ShareDonut, type DonutSize } from "@/components/charts/share-donut";
import { ColorSwatch } from "@/components/ui/color-swatch";
import { ASSET_CLASS_COLORS } from "@/lib/asset-classes";
import { cn } from "@/lib/utils";

import type { AllocationClass, AllocationView } from "../allocation-screen";

type Share = { value: number | null; formatted: string } | null;

/** Par de roscas: a carteira de hoje ao lado do alvo do perfil (só a carteira, sem perfil). */
export function AllocationVsTarget({
  allocation: { profile, classes, assetCountLabel },
  dims,
  compact,
}: {
  allocation: AllocationView;
  dims: DonutSize;
  /** Coluna estreita: títulos menores e as roscas mais juntas. */
  compact?: boolean;
}) {
  const portfolio = (
    <DonutColumn title="Sua carteira" compact={compact}>
      <ShareDonut
        arcs={toArcs(classes, ({ current }) => current)}
        dims={dims}
        caption="Atual"
        value={assetCountLabel}
        label={`Sua carteira: ${describeShares(classes, ({ current }) => current)}`}
      />
    </DonutColumn>
  );
  if (!profile) {
    return (
      <div className="flex flex-col items-center gap-3">
        {portfolio}
        <NoProfileNote />
      </div>
    );
  }
  return (
    <div className={cn("grid grid-cols-2", compact ? "gap-2" : "gap-3")}>
      {portfolio}
      <DonutColumn title={`Perfil ${profile.label}`} compact={compact}>
        <ShareDonut
          arcs={toArcs(classes, ({ target }) => target)}
          dims={dims}
          caption="Alvo"
          value={profile.label}
          label={`Alvo do perfil ${profile.label}: ${describeShares(classes, ({ target }) => target)}`}
        />
      </DonutColumn>
    </div>
  );
}

/** Legenda das cores das classes. */
export function ClassLegend({ classes }: { classes: AllocationClass[] }) {
  return (
    <div className="flex flex-wrap justify-center gap-x-3.5 gap-y-1.5 text-13 text-mist">
      {classes.map(({ assetClass, label }) => (
        <span key={assetClass} className="inline-flex items-center gap-1.5">
          <ColorSwatch color={ASSET_CLASS_COLORS[assetClass]} />
          {label}
        </span>
      ))}
    </div>
  );
}

function DonutColumn({
  title,
  compact,
  children,
}: {
  title: string;
  compact?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-2.5">
      <strong className={compact ? "text-13" : "text-14"}>{title}</strong>
      {children}
    </div>
  );
}

/** "Responda o perfil": sem ele, não há alvo para comparar. */
function NoProfileNote() {
  return (
    <p className="m-0 text-center text-13 leading-[1.55] text-mist">
      Você ainda não respondeu o perfil de investidor, então não há alvo para comparar.{" "}
      <Link href="/perfil/investidor" className="font-bold text-sand underline">
        Responder o perfil
      </Link>
    </p>
  );
}

function toArcs(classes: AllocationClass[], shareOf: (item: AllocationClass) => Share) {
  return classes.map((item) => ({
    id: item.assetClass,
    color: ASSET_CLASS_COLORS[item.assetClass],
    value: shareOf(item)?.value ?? 0,
  }));
}

function describeShares(classes: AllocationClass[], shareOf: (item: AllocationClass) => Share) {
  return classes.map((item) => `${item.label} ${shareOf(item)?.formatted ?? "0%"}`).join(", ");
}
