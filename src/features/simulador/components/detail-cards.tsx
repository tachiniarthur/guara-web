import type { ReactNode } from "react";

import { PanelHeader } from "@/components/ui/panel";
import type { IconName } from "@/components/ui/icon";
import { barWidth } from "@/lib/bar-width";
import { cn } from "@/lib/utils";

import type { CompositionSection, RowsSection, TimelineSection } from "../simulator-screen";
import { SimulatorPanel, TipBlock, type SimulatorAccent } from "./simulator-panel";

const TONE_CLASSES: Record<RowsSection["rows"][number]["tone"], string> = {
  neutral: "text-sand",
  positive: "text-folha",
  negative: "text-urucum",
  info: "text-arara",
  highlight: "text-tucano",
  muted: "text-caption",
};

function DetailCard({
  section,
  children,
}: {
  section: { title: string; subtitle: string };
  children: ReactNode;
}) {
  return (
    <SimulatorPanel>
      <PanelHeader title={section.title} subtitle={section.subtitle} titleClassName="text-18" />
      {children}
    </SimulatorPanel>
  );
}

/** Etapas numa linha do tempo. `hasWideLabels`: a coluna da esquerda leva palavras, não datas. */
export function TimelineCard({
  section,
  accent,
  hasWideLabels = false,
}: {
  section: TimelineSection;
  accent: SimulatorAccent;
  hasWideLabels?: boolean;
}) {
  const last = section.items.length - 1;
  return (
    <DetailCard section={section}>
      <ol className="m-0 flex list-none flex-col p-0">
        {section.items.map((item, index) => (
          <li
            key={index}
            className={cn(
              "grid items-start gap-2.5",
              hasWideLabels
                ? "grid-cols-[5.25rem_1.25rem_minmax(0,1fr)]"
                : "grid-cols-[4rem_1.25rem_minmax(0,1fr)]",
            )}
          >
            <span className="pt-px text-13 font-bold text-mist tabular-nums">{item.when}</span>
            <span className="relative flex h-full min-h-11 justify-center">
              <span
                className={cn(
                  "relative z-1 mt-1 size-3 rounded-full border-2",
                  accent === "folha" ? "border-folha" : "border-arara",
                  item.isDone ? (accent === "folha" ? "bg-folha" : "bg-arara") : "bg-card",
                )}
              />
              {index < last && (
                <span aria-hidden="true" className="absolute top-4 -bottom-1.5 w-0.5 bg-line" />
              )}
            </span>
            <span className="flex flex-col pb-2.5 leading-[1.35]">
              <strong className="text-15 tabular-nums">{item.title}</strong>
              <span className="text-12 text-caption">{item.note}</span>
            </span>
          </li>
        ))}
      </ol>
    </DetailCard>
  );
}

/** De onde vem o dinheiro: uma barra dividida e o valor de cada parte. */
export function CompositionCard({
  section,
  accent,
}: {
  section: CompositionSection;
  accent: SimulatorAccent;
}) {
  const accentColor = `var(--guara-${accent})`;
  const colors: Record<CompositionSection["slices"][number]["id"], string> = {
    saved: "#3E6A8C",
    deposits: "var(--guara-caption)",
    earnings: accentColor,
  };
  return (
    <DetailCard section={section}>
      <div
        role="img"
        aria-label={section.slices
          .map((slice) => `${slice.label}: ${slice.share.formatted}`)
          .join(", ")}
        className="flex h-4 origin-left animate-grow-x gap-0.5 overflow-hidden rounded-full"
      >
        {section.slices.map((slice) => (
          <span
            key={slice.id}
            style={{ width: barWidth(slice.share.value ?? 0), background: colors[slice.id] }}
          />
        ))}
      </div>
      <div>
        {section.slices.map((slice) => (
          <div key={slice.id} className="flex items-center justify-between gap-2.5 py-2">
            <span className="flex items-center gap-2 text-14">
              <span
                aria-hidden="true"
                className="size-3 rounded-[3px]"
                style={{ background: colors[slice.id] }}
              />
              {slice.label}
            </span>
            <span className="text-14 font-bold tabular-nums">
              {slice.amount.formatted}{" "}
              <span className="font-normal text-caption">{`· ${slice.share.formatted}`}</span>
            </span>
          </div>
        ))}
      </div>
      <TipBlock icon="target" iconColor={accentColor} parts={section.tip} />
    </DetailCard>
  );
}

/** Lista de "rótulo: valor", com a dica e a ação no fim. */
export function RowsCard({
  section,
  tipIcon = "target",
  tipColor = "var(--guara-arara)",
  children,
}: {
  section: RowsSection;
  tipIcon?: IconName;
  tipColor?: string;
  /** Ação no pé do card. */
  children?: ReactNode;
}) {
  return (
    <DetailCard section={section}>
      <div>
        {section.rows.map((row, index) => (
          <div
            key={index}
            className="flex items-center justify-between gap-3 border-b border-line py-[0.6875rem] last:border-b-0"
          >
            <span className="flex min-w-0 flex-col leading-[1.35]">
              <span className="text-14 font-semibold">{row.title}</span>
              {row.detail && <span className="text-12 text-caption">{row.detail}</span>}
            </span>
            <strong
              className={cn(
                "text-right text-15 whitespace-nowrap tabular-nums",
                TONE_CLASSES[row.tone],
              )}
            >
              {row.value}
            </strong>
          </div>
        ))}
      </div>
      {section.tip && <TipBlock icon={tipIcon} iconColor={tipColor} parts={section.tip} />}
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </DetailCard>
  );
}
