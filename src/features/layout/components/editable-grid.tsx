"use client";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
  type Announcements,
  type DragOverEvent,
  type DragStartEvent,
  type DropAnimation,
} from "@dnd-kit/core";
import {
  SortableContext,
  type SortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { AnimatePresence, MotionConfig } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { Icon } from "@/components/ui/icon";
import { prefersReducedMotion } from "@/lib/reduced-motion";
import { cn } from "@/lib/utils";

import { type BlockDef, type LayoutBlock, moveBlock, updateBlock, widthLabel } from "../model";
import { spanOf } from "../grid-columns";
import type { ScreenLayout } from "../use-screen-layout";
import { EditableBlock } from "./editable-block";

/**
 * Sem deslocamento calculado pelo dnd-kit: com blocos de tamanhos diferentes, a estratégia de grade
 * dele sobrepõe os vizinhos. A ordem muda de verdade enquanto arrasta, a grade CSS se reorganiza e
 * o `layout` do Motion leva cada vizinho até o lugar novo.
 */
const LIVE_REORDER: SortingStrategy = () => null;

/** Soltar: o bloco assenta no lugar com a curva padrão do site. */
const DROP: DropAnimation = { duration: 240, easing: "cubic-bezier(0.22, 1, 0.36, 1)" };

/** Coordenadas do leitor de tela em pt-BR (dnd-kit fala em inglês por padrão). */
function announcements(labelOf: (id: string) => string): Announcements {
  return {
    onDragStart: ({ active }) =>
      `${labelOf(String(active.id))} selecionado. Use as setas para mover e espaço para soltar.`,
    onDragOver: ({ active, over }) =>
      over ? `${labelOf(String(active.id))} sobre ${labelOf(String(over.id))}.` : "",
    onDragEnd: ({ active, over }) =>
      over
        ? `${labelOf(String(active.id))} solto no lugar de ${labelOf(String(over.id))}.`
        : `${labelOf(String(active.id))} solto.`,
    onDragCancel: ({ active }) => `Movimento de ${labelOf(String(active.id))} cancelado.`,
  };
}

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

  if (!layout.editing) {
    return (
      <div className={gridClass}>
        {visible.map((block) => (
          <BlockFrame key={block.id} block={block} def={defOf(block.id)}>
            {renderBlock(block.id)}
          </BlockFrame>
        ))}
      </div>
    );
  }

  return (
    <EditingGrid
      layout={layout}
      defOf={defOf}
      visible={visible}
      gridClass={gridClass}
      renderBlock={renderBlock}
      emptyLabel={emptyLabel}
    />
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

function EditingGrid({
  layout,
  defOf,
  visible,
  gridClass,
  renderBlock,
  emptyLabel,
}: {
  layout: ScreenLayout;
  defOf: (id: string) => BlockDef;
  visible: LayoutBlock[];
  gridClass: string;
  renderBlock: (id: string) => ReactNode;
  emptyLabel?: string;
}) {
  const [activeId, setActiveId] = useState<string | null>(null);
  // Menos movimento (sistema ou Configurações): o bloco solto aparece no lugar, sem deslizar.
  const reduceMotion = prefersReducedMotion();
  const gridRef = useRef<HTMLDivElement>(null);
  /** A ordem de antes do arrasto, para o Esc devolver tudo. */
  const before = useRef<LayoutBlock[] | null>(null);
  const sensors = useSensors(
    // Mouse: começa depois de 6 px (um clique nos botões do bloco continua sendo clique).
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // Toque longo: um toque rápido continua rolando a página.
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const labelOf = (id: string) => defOf(id).label;

  const onDragStart = ({ active }: DragStartEvent) => {
    before.current = layout.blocks;
    setActiveId(String(active.id));
  };
  // A ordem muda a cada bloco que o ponteiro cruza (os vizinhos abrem espaço na hora).
  const onDragOver = ({ active, over }: DragOverEvent) => {
    if (over && active.id !== over.id) {
      layout.change(moveBlock(layout.blocks, String(active.id), String(over.id)));
    }
  };
  const onDragEnd = () => {
    before.current = null;
    setActiveId(null);
  };
  const onDragCancel = () => {
    if (before.current) layout.change(before.current);
    onDragEnd();
  };

  const active = activeId ? visible.find((b) => b.id === activeId) : undefined;

  return (
    <MotionConfig reducedMotion={reduceMotion ? "always" : "never"}>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        onDragCancel={onDragCancel}
        accessibility={{
          announcements: announcements(labelOf),
          screenReaderInstructions: {
            draggable:
              "Para mover o bloco, aperte espaço ou enter, use as setas e aperte espaço de novo para soltar. Esc cancela.",
          },
        }}
      >
        <SortableContext items={visible.map((b) => b.id)} strategy={LIVE_REORDER}>
          <div ref={gridRef} className={gridClass}>
            <AnimatePresence initial={false}>
              {visible.map((block) => (
                <EditableBlock
                  key={block.id}
                  block={block}
                  def={defOf(block.id)}
                  gridRef={gridRef}
                  onChange={(patch) => layout.change(updateBlock(layout.blocks, block.id, patch))}
                >
                  {renderBlock(block.id)}
                </EditableBlock>
              ))}
            </AnimatePresence>
            {visible.length === 0 && emptyLabel && (
              <p className="col-span-12 m-0 rounded-card border border-dashed border-line-strong p-5 text-center text-14 text-mist">
                {emptyLabel}
              </p>
            )}
          </div>
        </SortableContext>
        {/* No `body`: um ancestral com `transform` (entrada da página) desloca o `position: fixed`. */}
        {typeof document !== "undefined" &&
          createPortal(
            <DragOverlay dropAnimation={reduceMotion ? null : DROP}>
              {active ? <DragGhost label={labelOf(active.id)} columns={active.columns} /> : null}
            </DragOverlay>,
            document.body,
          )}
      </DndContext>
    </MotionConfig>
  );
}

/** O que acompanha o dedo: leve (sem redesenhar gráficos), com o nome e a largura do bloco. */
function DragGhost({ label, columns }: { label: string; columns: number }) {
  return (
    <div className="flex h-full min-h-24 scale-[1.02] cursor-grabbing items-center justify-center gap-2 rounded-card border-2 border-sand bg-card shadow-[0_18px_40px_rgba(0,0,0,.35)]">
      <Icon name="grip" size={18} strokeWidth={2.6} className="text-mist" />
      <span className="text-15 font-bold">{label}</span>
      <span className="text-13 text-mist">· {widthLabel(columns)}</span>
    </div>
  );
}
