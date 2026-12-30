import { cn } from "@/lib/utils";

import { IconRowList, type IconRow } from "./icon-row-list";
import { Panel, PanelHeader } from "./panel";

/** "Como funciona": itens com ícone em bloco, título e explicação curta. */
export function GuidePanel({
  title,
  items,
  className,
}: {
  title: string;
  items: IconRow[];
  className?: string;
}) {
  return (
    <Panel className={cn("grow gap-3.5 p-5.5", className)}>
      <PanelHeader title={title} titleClassName="text-18 tracking-normal" />
      <IconRowList items={items} />
    </Panel>
  );
}
