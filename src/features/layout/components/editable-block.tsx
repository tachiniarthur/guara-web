"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { motion, type Transition } from "motion/react";
import { useState, type ReactNode } from "react";

import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

import { getGridMode, spanOf } from "../grid-columns";
import { type BlockDef, type LayoutBlock, columnRange, stepColumns, widthLabel } from "../model";
import { WidthHandle } from "./width-handle";

/**
 * Reflow dos vizinhos (tamanho, ocultar, reexibir): mola curta e sem ultrapassar o ponto, como
 * pede um app de finanças. Só transform (o `layout` do Motion anima por transform).
 */
const REFLOW: Transition = { type: "spring", bounce: 0, visualDuration: 0.28 };

/** O que muda num bloco. */
export type BlockPatch = Partial<Omit<LayoutBlock, "id">>;

/** Um bloco em edição: arrasta, muda de largura e se esconde. */
export function EditableBlock({
  block,
  def,
  gridRef,
  onChange,
  children,
}: {
  block: LayoutBlock;
  def: BlockDef;
  gridRef: React.RefObject<HTMLDivElement | null>;
  onChange: (patch: BlockPatch) => void;
  children: ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: block.id });
  /** Enquanto uma alça é arrastada: mostra a medida no meio do bloco. */
  const [resizing, setResizing] = useState(false);
  const { min, max } = columnRange(def);
  // Os ouvintes do dnd-kit vêm tipados como `Function`: estes são os dos três sensores usados.
  const on = listeners as
    | {
        onMouseDown?: React.MouseEventHandler<HTMLElement>;
        onTouchStart?: React.TouchEventHandler<HTMLElement>;
        onKeyDown?: React.KeyboardEventHandler<HTMLElement>;
      }
    | undefined;
  // Mouse e toque arrastam pelo bloco inteiro; o teclado, pela alça (foco e leitor de tela).
  const pointerListeners = { onMouseDown: on?.onMouseDown, onTouchStart: on?.onTouchStart };
  const mode = () => (gridRef.current ? getGridMode(gridRef.current) : "desk");
  const stepWidth = (direction: -1 | 1) => {
    const current = mode();
    if (current === "phone") return;
    const next = stepColumns(def, block.columns, direction, current);
    if (next !== block.columns) onChange({ columns: next });
  };

  return (
    // Fora: a coluna (o deslocamento do dnd-kit fica nulo com o reordenar ao vivo).
    // Dentro: reflow, entrada e saída (Motion). Cada um no seu elemento, sem brigar.
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("flex min-w-0 touch-manipulation flex-col *:grow", spanOf(def, block.columns))}
      {...pointerListeners}
    >
      <motion.div
        // Reflow dos vizinhos (arrasto, tamanho, ocultar). Só a posição anima: o tamanho segue o
        // ponteiro na hora (esticar o conteúdo deformaria os gráficos).
        layout="position"
        transition={REFLOW}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.17 } }}
        className={cn(
          "relative flex min-w-0 flex-col rounded-card outline-2 outline-offset-4 outline-dashed select-none *:grow",
          resizing ? "outline-sand" : "outline-line-strong",
          isDragging && "opacity-40",
          !isDragging && "cursor-grab",
        )}
      >
        {/* O conteúdo continua à vista, mas não reage a clique nem a foco durante a edição. */}
        <div inert className="flex min-w-0 flex-col *:grow">
          {children}
        </div>

        {resizing && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 z-20 -translate-1/2 rounded-full border border-line-strong bg-canvas/95 px-3.5 py-1.5 text-13 font-bold whitespace-nowrap text-sand shadow-[0_8px_24px_rgba(0,0,0,.35)] backdrop-blur"
          >
            {widthLabel(block.columns)}
          </div>
        )}

        <div
          className="absolute -top-3.5 right-3 z-10 flex items-center gap-0.5 rounded-full border border-line-strong bg-canvas p-0.5 shadow-[0_6px_16px_rgba(0,0,0,.25)]"
          onMouseDown={(event) => event.stopPropagation()}
          onTouchStart={(event) => event.stopPropagation()}
        >
          <button
            ref={setActivatorNodeRef}
            type="button"
            aria-label={`Mover ${def.label}`}
            className="flex size-11 cursor-grab items-center justify-center rounded-full text-mist hover:text-sand focus-visible:outline-2 focus-visible:outline-sand @desk:size-9"
            {...attributes}
            onKeyDown={on?.onKeyDown}
            // A alça também arrasta com mouse e toque (o resto da pílula não).
            onMouseDown={on?.onMouseDown}
            onTouchStart={on?.onTouchStart}
            style={{ touchAction: "none" }}
          >
            <Icon name="grip" size={18} strokeWidth={2.6} />
          </button>
          <PillButton
            label={`Diminuir a largura de ${def.label}`}
            icon="minus"
            disabled={block.columns <= min}
            className="hidden @tab:flex"
            onClick={() => stepWidth(-1)}
          />
          <PillButton
            label={`Aumentar a largura de ${def.label}`}
            icon="plus"
            disabled={block.columns >= max}
            className="hidden @tab:flex"
            onClick={() => stepWidth(1)}
          />
          <PillButton
            label={`Ocultar ${def.label}`}
            icon="eye-off"
            onClick={() => onChange({ hidden: true })}
          />
        </div>

        {max > min && (
          <WidthHandle
            label={`Largura de ${def.label}: ${widthLabel(block.columns)}. Setas para os lados mudam.`}
            block={block}
            def={def}
            gridRef={gridRef}
            onResizing={setResizing}
            onChange={onChange}
            onKey={(key) => {
              if (key === "ArrowRight") stepWidth(1);
              else if (key === "ArrowLeft") stepWidth(-1);
              else return false;
              return true;
            }}
          />
        )}
      </motion.div>
    </div>
  );
}

function PillButton({
  label,
  icon,
  onClick,
  disabled,
  className,
}: {
  label: string;
  icon: "minus" | "plus" | "eye-off";
  onClick: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "flex size-11 pressable items-center justify-center rounded-full text-mist hover:bg-shade hover:text-sand focus-visible:outline-2 focus-visible:outline-sand disabled:opacity-35 @desk:size-9",
        className,
      )}
    >
      <Icon name={icon} size={18} />
    </button>
  );
}
