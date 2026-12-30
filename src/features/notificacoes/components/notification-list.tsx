import type { ReactNode } from "react";

import { ErrorBlock, FilterEmptyBlock, StateBlock } from "@/components/states/state-block";
import { Button, ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";

import { TOPICS } from "../topics";
import type { Notifications } from "../use-notifications";
import { NotificationCard } from "./notification-card";

/** Altura do cartão que ocupa o lugar da lista vazia ou que falhou. */
const REPLACEMENT_CLASS = "min-h-62 justify-center";

/** Os avisos novos, os anteriores e "Ver mais"; vazio, filtro sem nada e erro no mesmo lugar. */
export function NotificationList({ notifications }: { notifications: Notifications }) {
  const { items, topic, setTopic, summary, markRead } = notifications;
  if (notifications.hasFailed) {
    return (
      <Panel className={REPLACEMENT_CLASS}>
        <ErrorBlock />
      </Panel>
    );
  }
  if (!items) return <Panel aria-busy="true" className={REPLACEMENT_CLASS} />;
  if (items.length === 0) {
    return (
      <Panel className={REPLACEMENT_CLASS}>
        {topic === "all" ? (
          <NothingYet />
        ) : (
          <NothingInTopic topic={topic} onClear={() => setTopic("all")} />
        )}
      </Panel>
    );
  }

  const fresh = items.filter((item) => item.isUnread);
  const older = items.filter((item) => !item.isUnread);
  // No filtro, a API só conta as novas de todos os assuntos: mostrar o total confundiria.
  const freshTitle = topic === "all" && summary ? `Novas · ${summary.unreadCount}` : "Novas";
  const toCard = (item: (typeof items)[number]) => (
    <NotificationCard key={item.id} item={item} onOpen={() => markRead(item.id)} />
  );
  return (
    <>
      {fresh.length > 0 && <Group title={freshTitle}>{fresh.map(toCard)}</Group>}
      {older.length > 0 && <Group title="Anteriores">{older.map(toCard)}</Group>}
      {notifications.hasMore && (
        <Button
          variant="secondary"
          size="md"
          className="self-center"
          disabled={notifications.isLoadingMore}
          onClick={notifications.loadMore}
        >
          <span>{notifications.isLoadingMore ? "Carregando…" : "Ver mais"}</span>
        </Button>
      )}
    </>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="m-0 text-12 font-extrabold tracking-[.1em] text-caption uppercase">{title}</h2>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">{children}</ul>
    </section>
  );
}

function NothingYet() {
  return (
    <StateBlock
      icon="check"
      title="Tudo em dia"
      action={
        <ButtonLink href="/configuracoes" size="md">
          <span>Escolher como receber</span>
        </ButtonLink>
      }
    >
      Você não tem notificações. Avisos de tetos, preços e compras fora do padrão aparecem aqui.
    </StateBlock>
  );
}

function NothingInTopic({
  topic,
  onClear,
}: {
  topic: Notifications["topic"];
  onClear: () => void;
}) {
  const label = TOPICS.find(({ value }) => value === topic)?.label;
  return (
    <FilterEmptyBlock onClear={onClear}>{`Nenhuma notificação de ${label}.`}</FilterEmptyBlock>
  );
}
