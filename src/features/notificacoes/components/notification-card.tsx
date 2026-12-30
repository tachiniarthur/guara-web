import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

import { notificationStyle, targetHref } from "../notification-style";
import type { NotificationItem } from "../notifications-screen";

/** Um aviso: ícone no tom do tipo, texto, o que ele abre e o ponto de não lida. */
export function NotificationCard({
  item,
  onOpen,
}: {
  item: NotificationItem;
  /** A pessoa abriu o que o aviso mostra. */
  onOpen: () => void;
}) {
  const style = notificationStyle(item);
  return (
    <li
      className={cn(
        "flex items-center gap-3.5 rounded-bubble border border-line px-4 py-3.5",
        item.isUnread ? "bg-card" : "bg-transparent",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-xl",
          style.className,
        )}
      >
        <Icon name={style.icon} />
      </span>
      <span className="flex min-w-0 grow flex-col gap-0.5 leading-[1.4]">
        <strong className="text-15">{item.title}</strong>
        <span className="text-13 text-mist">{item.text}</span>
        <span className="text-12 text-caption">{item.meta}</span>
      </span>
      {item.target && (
        <ButtonLink
          href={targetHref(item.target)}
          variant="secondary"
          size="sm"
          onClick={item.isUnread ? onOpen : undefined}
        >
          <span>{item.target.label}</span>
        </ButtonLink>
      )}
      {item.isUnread && (
        <span
          role="img"
          aria-label="Não lida"
          className="size-2.5 shrink-0 rounded-full bg-tucano"
        />
      )}
    </li>
  );
}
