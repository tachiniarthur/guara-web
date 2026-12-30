"use client";

import { useState, type ReactNode } from "react";

import { MobileHeader } from "@/components/layout/mobile-header";
import { DetailHeader, Page } from "@/components/layout/page";
import { LoadingStatus } from "@/components/states/skeleton";
import { ErrorBlock } from "@/components/states/state-block";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Icon } from "@/components/ui/icon";
import { ListRow, RowList } from "@/components/ui/list-row";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { useSession } from "@/features/acesso/session";

import { useSubscriptionCalendar, type SubscriptionCalendarMonth } from "../subscriptions-screen";
import { BillingMonthGrid } from "./billing-month-grid";

/** Calendário de cobranças: o mês atual e os próximos, com os dados da API. */
export function BillingCalendarScreen() {
  const { live } = useSession();
  const { data, isError } = useSubscriptionCalendar({ enabled: live });
  const [monthIndex, setMonthIndex] = useState(0);

  if (!live || isError) {
    return (
      <CalendarFrame subtitle="Assinaturas">
        <ErrorBlock />
      </CalendarFrame>
    );
  }
  const month = data?.months[monthIndex];
  if (!data || !month) {
    return (
      <CalendarFrame subtitle="Assinaturas">
        <LoadingStatus />
        <p className="m-0 text-14 text-mist">Carregando as cobranças…</p>
      </CalendarFrame>
    );
  }
  return (
    <CalendarFrame subtitle={month.title}>
      <div className="flex flex-col gap-4 @tab:gap-5 @desk:grid @desk:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] @desk:items-stretch">
        <BillingMonthGrid
          month={month}
          previousName={data.months[monthIndex - 1]?.name}
          nextName={data.months[monthIndex + 1]?.name}
          onPrevious={() => setMonthIndex((index) => index - 1)}
          onNext={() => setMonthIndex((index) => index + 1)}
          note={data.todayNote}
        />
        <ChargesPanel month={month} />
      </div>
    </CalendarFrame>
  );
}

function CalendarFrame({ subtitle, children }: { subtitle: string; children: ReactNode }) {
  return (
    <Page
      padding="detail"
      zoom={1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<MobileHeader title="Calendário de cobranças" back="/assinaturas" balanced />}
    >
      <Breadcrumb
        className="hidden flex-wrap @tab:flex"
        items={[{ label: "Assinaturas", href: "/assinaturas" }, { label: "Calendário" }]}
      />
      <DetailHeader title="Calendário de cobranças" subtitle={subtitle} />
      {children}
    </Page>
  );
}

/** As cobranças do mês em lista, com a situação de cada uma. */
function ChargesPanel({ month }: { month: SubscriptionCalendarMonth }) {
  const charges = month.days.flatMap((day) => day.charges);
  return (
    <Panel className="gap-3.5 p-5.5">
      <PanelHeader
        title={`Cobranças de ${month.name.toLowerCase()}`}
        subtitle={month.summary}
        titleClassName="text-18 tracking-normal"
      />
      {charges.length > 0 ? (
        <RowList>
          {charges.map((charge, index) => (
            <ListRow
              key={charge.subscriptionId}
              href={`/assinaturas/${charge.subscriptionId}`}
              leading={
                <span
                  aria-hidden="true"
                  className="flex size-[2.375rem] shrink-0 items-center justify-center rounded-[0.625rem] border border-line bg-canvas font-display text-15 font-bold"
                >
                  {charge.name.charAt(0)}
                </span>
              }
              title={charge.name}
              meta={charge.detail}
              value={charge.amount.formatted}
              divider={index < charges.length - 1}
            />
          ))}
        </RowList>
      ) : (
        <p className="m-0 text-14 text-mist">Nenhuma cobrança prevista neste mês.</p>
      )}
      <div className="flex items-start gap-2.5 rounded-[0.875rem] bg-shade px-3.5 py-3 text-13 leading-normal text-sand">
        <span className="mt-px text-mist">
          <Icon name="calendar" size={16} />
        </span>
        <span>{month.note}</span>
      </div>
    </Panel>
  );
}
