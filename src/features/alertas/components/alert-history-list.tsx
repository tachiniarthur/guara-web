import { GuaraAvatar } from "@/components/ui/guara-avatar";
import { Tag } from "@/components/ui/tag";

import type { AlertHistoryItem } from "../alerts-screen";

/** Histórico de avisos. `isStacked` coloca a etiqueta de pendência embaixo do texto (celular). */
export function AlertHistoryList({
  items,
  isStacked = false,
}: {
  items: AlertHistoryItem[];
  isStacked?: boolean;
}) {
  return (
    <ul className="m-0 list-none p-0">
      {items.map((item) => (
        <li key={item.id} className="flex items-start gap-3 border-b border-line py-3">
          <GuaraAvatar size={32} variant="ring" />
          <span className="flex min-w-0 grow flex-col leading-[1.4]">
            <span className="font-medium">{item.text}</span>
            <span className="text-12 text-caption">{item.whenLabel}</span>
            {isStacked && item.pendingLabel && (
              <Tag tone="urucum" className="mt-1 self-start">
                {item.pendingLabel}
              </Tag>
            )}
          </span>
          {!isStacked && item.pendingLabel && <Tag tone="urucum">{item.pendingLabel}</Tag>}
        </li>
      ))}
    </ul>
  );
}
