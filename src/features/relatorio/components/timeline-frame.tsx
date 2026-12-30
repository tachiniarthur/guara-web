import type { ReactNode } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { ListFilter } from "@/components/ui/list-filter";
import { Panel } from "@/components/ui/panel";

import type { ReportTimeline, ReportTimelineDay } from "../report-screen";
import { TimelineDays } from "./timeline-days";
import { TimelineTotalCards, TimelineTotalTiles } from "./timeline-totals";

export type TimelineFilter = {
  label: string;
  options: string[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
};

/** A forma da linha do tempo completa: filtros, totais e os dias (em duas colunas no desktop). */
export function TimelineFrame({
  caption,
  countLabel,
  periodFilter,
  kindFilter,
  timeline,
  days,
  replacement,
  footer,
}: {
  /** "1 a 23 de novembro · todos os bancos". */
  caption: string;
  /** "118 lançamentos"; `null` enquanto não se sabe. */
  countLabel: string | null;
  periodFilter: TimelineFilter;
  kindFilter: TimelineFilter;
  timeline: ReportTimeline | undefined;
  days: ReportTimelineDay[];
  /** O que fica no lugar dos dias: carregando, erro, sem lançamentos. */
  replacement: ReactNode;
  footer: ReactNode;
}) {
  const half = Math.ceil(days.length / 2);
  return (
    <Page
      padding="detail"
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title="Linha do tempo" subtitle={caption} back="/relatorio" balanced />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Relatórios", href: "/relatorio" }, { label: "Linha do tempo" }]}
      />
      <DetailHeader
        title="Linha do tempo completa"
        subtitle={countLabel ? `${caption} · ${countLabel}` : caption}
        actions={
          <ButtonLink
            href="/relatorio/linha-do-tempo?exportar"
            scroll={false}
            variant="secondary"
            size="sm"
          >
            <Icon name="arrow-down-to" size={18} />
            <span>Exportar</span>
          </ButtonLink>
        }
      />

      {/* Celular e tablet */}
      <div className="flex flex-col gap-4 @tab:gap-5 @desk:hidden">
        <ListFilter
          {...periodFilter}
          className="-mr-4 overflow-hidden @tab:mr-0 @tab:flex-wrap @tab:overflow-visible"
        />
        <ListFilter {...kindFilter} className="-mr-4 overflow-hidden" />
        {timeline && <TimelineTotalTiles timeline={timeline} />}
        {replacement ?? <TimelineDays days={days} />}
        {footer}
      </div>

      {/* Desktop: filtros numa linha, totais em cards e a linha do tempo em duas colunas. */}
      <div className="hidden flex-col gap-6 @desk:flex">
        <div className="flex items-center justify-between gap-3">
          <ListFilter {...periodFilter} />
          <ListFilter {...kindFilter} className="flex-wrap" />
        </div>
        {timeline && <TimelineTotalCards timeline={timeline} />}
        <Panel className="gap-4 p-6">
          {replacement ?? (
            <div className="grid grid-cols-2 items-start gap-12">
              <TimelineDays days={days.slice(0, half)} />
              <TimelineDays days={days.slice(half)} />
            </div>
          )}
          {footer}
        </Panel>
      </div>
    </Page>
  );
}
