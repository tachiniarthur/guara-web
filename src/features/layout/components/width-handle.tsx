"use client";

import { useRef, type PointerEvent as ReactPointerEvent, type RefObject } from "react";

import { Icon } from "@/components/ui/icon";

import { getGridMode, type GridMode } from "../grid-columns";
import { type BlockDef, GRID_COLUMNS, type LayoutBlock, snapColumns } from "../model";

/**
 * Alça do lado direito, no meio (tablet e desktop; no celular o bloco ocupa a largura toda). Segue
 * o ponteiro e encaixa nas larguras pré-definidas: 1/4, 1/3, metade, 2/3, 3/4 ou toda (no tablet,
 * metade ou toda). O bloco muda na hora, com a largura no meio dele; o estado só muda quando a
 * largura encaixada muda (não a cada movimento do ponteiro).
 */
export function WidthHandle({
  label,
  block,
  def,
  gridRef,
  onResizing,
  onChange,
  onKey,
}: {
  label: string;
  block: LayoutBlock;
  def: BlockDef;
  gridRef: RefObject<HTMLDivElement | null>;
  onResizing: (resizing: boolean) => void;
  onChange: (patch: { columns: number }) => void;
  /** Teclado: devolve `true` quando a tecla foi usada. */
  onKey: (key: string) => boolean;
}) {
  const start = useRef<{
    x: number;
    width: number;
    column: number;
    gridWidth: number;
    mode: GridMode;
  } | null>(null);

  const onPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const grid = gridRef.current;
    // A coluna é a caixa de fora (a de dentro pode estar no meio de uma animação).
    const cell = event.currentTarget.parentElement?.parentElement;
    if (!grid || !cell) return;
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    const gap = parseFloat(getComputedStyle(grid).columnGap) || 0;
    const gridWidth = grid.getBoundingClientRect().width;
    start.current = {
      x: event.clientX,
      width: cell.getBoundingClientRect().width,
      column: (gridWidth + gap) / GRID_COLUMNS,
      gridWidth,
      mode: getGridMode(grid),
    };
    onResizing(true);
  };
  const onPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const origin = start.current;
    if (!origin || origin.mode === "phone") return;
    const width = origin.width + event.clientX - origin.x;
    const columns =
      origin.mode === "desk"
        ? snapColumns(def, width / origin.column)
        : // Tablet: duas colunas só. Passou de 3/4 da grade, largura toda.
          snapColumns(def, width > origin.gridWidth * 0.75 ? GRID_COLUMNS : GRID_COLUMNS / 2);
    // O handler é recriado a cada render: `block` é sempre o atual.
    if (columns !== block.columns) onChange({ columns });
  };
  const end = () => {
    if (!start.current) return;
    start.current = null;
    onResizing(false);
  };

  return (
    <button
      type="button"
      aria-label={label}
      title="Arraste para mudar a largura"
      className="absolute top-1/2 -right-3 z-10 hidden h-14 w-6 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border border-line-strong bg-canvas text-mist shadow-[0_6px_16px_rgba(0,0,0,.25)] hover:border-sand hover:text-sand focus-visible:outline-2 focus-visible:outline-sand @tab:flex"
      style={{ touchAction: "none" }}
      onMouseDown={(event) => event.stopPropagation()}
      onTouchStart={(event) => event.stopPropagation()}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
      onKeyDown={(event) => {
        if (onKey(event.key)) event.preventDefault();
      }}
    >
      <Icon name="move-horizontal" size={14} />
    </button>
  );
}
