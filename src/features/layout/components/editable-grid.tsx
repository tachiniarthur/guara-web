"use client";

import { lazy, Suspense, type ReactNode } from "react";

import { cn } from "@/lib/utils";

import { spanOf } from "../grid-columns";
import { importEditingGrid } from "../load-editor";
import type { BlockDef, LayoutBlock } from "../model";
import type { ScreenLayout } from "../use-screen-layout";

const EditingGrid = lazy(importEditingGrid);

interface GridProps {
  layout: ScreenLayout;
  defs: readonly BlockDef[];
  /** Só os blocos deste grupo (as seções do Início). */
  group?: string;
  renderBlock: (id: string) => ReactNode;
  className?: string;
  /** Texto quando o grupo inteiro está oculto (só no modo de edição). */
  emptyLabel?: string;
}

/**
 * Grade de blocos da tela. Fora da edição é uma grade comum (nada muda no uso); na edição, cada
 * bloco pode ser arrastado (mouse, toque longo de 250 ms ou teclado pela alça), mudar de largura
 * entre as pré-definidas (alça do lado, ou − e +; tablet e desktop) e ser ocultado. A altura é
 * sempre a do conteúdo.
 */
export function EditableGrid({
  layout,
  defs,
  group,
  renderBlock,
  className,
  emptyLabel,
}: GridProps) {
  const defOf = (id: string) => defs.find((def) => def.id === id)!;
  const inGroup = layout.blocks.filter((b) => defs.some((d) => d.id === b.id && d.group === group));
  const visible = inGroup.filter((b) => !b.hidden);
  const gridClass = cn("grid grid-cols-12 gap-4 @desk:gap-6", className);

  const grid = (
    <div className={gridClass}>
      {visible.map((block) => (
        <BlockFrame key={block.id} block={block} def={defOf(block.id)}>
          {renderBlock(block.id)}
        </BlockFrame>
      ))}
    </div>
  );
  if (!layout.editing) return grid;

  return (
    <Suspense fallback={grid}>
      <EditingGrid
        layout={layout}
        defOf={defOf}
        visible={visible}
        gridClass={gridClass}
        renderBlock={renderBlock}
        emptyLabel={emptyLabel}
      />
    </Suspense>
  );
}

/** O bloco fora da edição: só a coluna escolhida. */
function BlockFrame({
  block,
  def,
  children,
}: {
  block: LayoutBlock;
  def: BlockDef;
  children: ReactNode;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col *:grow", spanOf(def, block.columns))}>{children}</div>
  );
}
