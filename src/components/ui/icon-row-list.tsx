import { cn } from "@/lib/utils";

import { Icon, type IconName } from "./icon";
import { ListRow, RowList } from "./list-row";

export type IconRow = { icon: IconName; title: string; text: string };

/** Lista com ícone em bloco à esquerda, título e uma linha de apoio. */
export function IconRowList({
  items,
  iconClassName = "bg-shade text-mist",
}: {
  items: readonly IconRow[];
  /** Fundo e cor do bloco do ícone. */
  iconClassName?: string;
}) {
  return (
    <RowList>
      {items.map((item, index) => (
        <ListRow
          key={item.title}
          title={item.title}
          meta={item.text}
          divider={index < items.length - 1}
          leading={
            <span
              aria-hidden="true"
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-xl",
                iconClassName,
              )}
            >
              <Icon name={item.icon} size={20} />
            </span>
          }
        />
      ))}
    </RowList>
  );
}
