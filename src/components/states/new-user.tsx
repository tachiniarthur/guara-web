import Link from "next/link";
import type { ReactNode } from "react";

import { BrandLogo } from "@/components/layout/brand";
import { DetailHeader, Page } from "@/components/layout/page";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EmptyState } from "@/components/ui/empty-state";
import { Icon, type IconName } from "@/components/ui/icon";
import { ListRow, RowList } from "@/components/ui/list-row";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { UserInitialsText } from "@/components/layout/user-text";
import { cn } from "@/lib/utils";

/** Barra do celular de quem ainda não conectou banco: logo, título e as iniciais (Meu perfil). */
export function NewUserHeader({ title }: { title: string }) {
  return (
    <header className="flex h-16 shrink-0 items-center gap-2.5 px-4 md:hidden">
      <BrandLogo size={44} />
      <strong className="grow text-17">{title}</strong>
      <Link
        href="/perfil"
        aria-label="Meu perfil"
        className="flex size-11 items-center justify-center rounded-full bg-tucano font-display text-15 font-extrabold text-canvas no-underline"
      >
        <UserInitialsText />
      </Link>
    </header>
  );
}

/** Quatro números ainda sem dados ("—"), no topo do desktop. */
export function EmptyStatTiles({ items }: { items: { label: string; hint: string }[] }) {
  return (
    <div className="grid grid-cols-4 items-stretch gap-5">
      {items.map((item) => (
        <Panel key={item.label} className="gap-1.5 p-5.5">
          <span className="text-14 text-mist">{item.label}</span>
          <span className="font-display text-26 leading-[1.1] font-extrabold tracking-[-0.01em] text-caption tabular-nums">
            —
          </span>
          <span className="text-13 text-caption">{item.hint}</span>
        </Panel>
      ))}
    </div>
  );
}

/** Ícone em bloco rebaixado (32px) para as listas de exemplo. */
export function RowIcon({
  icon,
  tone = "neutral",
}: {
  icon: IconName;
  tone?: "neutral" | "tucano";
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-8 shrink-0 items-center justify-center rounded-xl",
        tone === "tucano" ? "bg-tucano-bg text-tucano" : "bg-shade text-mist",
      )}
    >
      <Icon name={icon} size={20} />
    </span>
  );
}

/** Card com uma lista do que aparece depois de conectar (valores em "—"). */
export function PreviewListPanel({
  title,
  items,
  note,
  className,
}: {
  title: string;
  items: readonly { icon: IconName; title: string; description?: string; value?: string }[];
  note?: ReactNode;
  className?: string;
}) {
  return (
    <Panel className={cn("p-4.5", className)}>
      <PanelHeader title={title} titleClassName="text-17 tracking-normal" />
      <RowList>
        {items.map((item, i) => (
          <ListRow
            key={item.title}
            title={item.title}
            meta={item.description}
            value={item.value}
            valueMeta={item.value ? <></> : undefined}
            divider={i < items.length - 1}
            leading={<RowIcon icon={item.icon} />}
          />
        ))}
      </RowList>
      {note && <p className="m-0 text-13 leading-[1.55] text-caption">{note}</p>}
    </Panel>
  );
}

/**
 * Molde das telas sem dados de quem ainda não conectou banco: estado vazio com o próximo passo,
 * cards de apoio e, no desktop, quatro números em "—".
 */
export function NewUserScreen({
  title,
  subtitle,
  stats,
  empty,
  side,
  sideGridOnTablet,
}: {
  title: string;
  subtitle: string;
  stats: { label: string; hint: string }[];
  empty: { icon: IconName; title: string; message: string; actions: ReactNode };
  side: ReactNode[];
  /** No tablet, os cards de apoio ficam lado a lado. */
  sideGridOnTablet?: boolean;
}) {
  return (
    <Page
      padding="detail"
      zoom={1.4}
      className="gap-4 @tab:gap-5 @desk:gap-6"
      header={<NewUserHeader title={title} />}
    >
      <Breadcrumb className="hidden flex-wrap @tab:flex" items={[{ label: title }]} />
      <DetailHeader title={title} subtitle={subtitle} />
      <div className="flex flex-col gap-4 @tab:gap-5 @desk:hidden">
        <EmptyState icon={empty.icon} title={empty.title} actions={empty.actions}>
          {empty.message}
        </EmptyState>
        {sideGridOnTablet ? (
          <div className="flex flex-col gap-4 @tab:grid @tab:grid-cols-2 @tab:items-stretch">
            {side}
          </div>
        ) : (
          side
        )}
      </div>
      <div className="hidden flex-col gap-6 @desk:flex">
        <EmptyStatTiles items={stats} />
        <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] items-stretch gap-5">
          <EmptyState icon={empty.icon} title={empty.title} actions={empty.actions} large>
            {empty.message}
          </EmptyState>
          <div className="flex min-w-0 flex-col gap-4 [&>*:last-child]:grow">{side}</div>
        </div>
      </div>
    </Page>
  );
}
