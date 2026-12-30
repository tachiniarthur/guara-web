"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type Ref } from "react";

import { cn } from "@/lib/utils";

import { createGlobeController, type GlobeController } from "./globe-controller";
import type { GlobeOrbit, GlobePlace } from "./globe-types";

/** Quanto cada seta do teclado gira, em graus. */
const KEY_ROTATIONS: Record<string, { lambda: number; phi: number }> = {
  ArrowLeft: { lambda: 15, phi: 0 },
  ArrowRight: { lambda: -15, phi: 0 },
  ArrowUp: { lambda: 0, phi: 15 },
  ArrowDown: { lambda: 0, phi: -15 },
};

type InteractiveGlobeProps = {
  places: GlobePlace[];
  orbit?: GlobeOrbit;
  selectedId: string | null;
  /** Escolhe um lugar (ou `null` para fechar os detalhes). */
  onSelect: (id: string | null) => void;
  /** Lugar para onde o globo gira (ex.: ao escolher na lista ao lado). Mude `focusKey` para repetir. */
  focusId?: string;
  focusKey?: number;
  /** Descrição para leitores de tela. */
  label: string;
};

/** Globo de pontos que o usuário gira arrastando (mouse, toque ou setas do teclado). */
export function InteractiveGlobe({
  places,
  orbit,
  selectedId,
  onSelect,
  focusId,
  focusKey,
  label,
}: InteractiveGlobeProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const labelElements = useRef(new Map<string, HTMLElement>());
  const controller = useRef<GlobeController | null>(null);
  const latestOnSelect = useRef(onSelect);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    latestOnSelect.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    if (!containerRef.current || !canvasRef.current) return;
    const elements = labelElements.current;
    const globe = createGlobeController({
      container: containerRef.current,
      canvas: canvasRef.current,
      getLabelElement: (id) => elements.get(id),
      onSelect: (id) => latestOnSelect.current(id),
    });
    controller.current = globe;
    let isCancelled = false;
    // Pontos dos continentes: um arquivo separado, carregado sob demanda. Sem ele, o globo aparece
    // só com os marcadores.
    void import("./dots")
      .then(({ GLOBE_DOTS }) => {
        if (!isCancelled) globe?.setLand(GLOBE_DOTS);
      })
      .catch(() => undefined)
      .then(() => {
        if (!isCancelled) setIsReady(true);
      });
    return () => {
      isCancelled = true;
      globe?.destroy();
      controller.current = null;
    };
  }, []);

  useEffect(() => controller.current?.setContent({ places, orbit }), [places, orbit]);
  useEffect(() => controller.current?.setSelected(selectedId), [selectedId]);
  useEffect(() => {
    if (focusId) controller.current?.focusPlace(focusId);
  }, [focusId, focusKey]);

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" && selectedId) return onSelect(null);
    const rotation = KEY_ROTATIONS[event.key];
    if (!rotation) return;
    event.preventDefault();
    controller.current?.rotateBy(rotation);
  }

  const markers = orbit ? [...places, orbit] : places;
  return (
    <div
      ref={containerRef}
      role="group"
      aria-roledescription="globo interativo"
      aria-label={`${label} Use as setas do teclado para girar.`}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="group/globe relative aspect-square w-full touch-pan-y rounded-full select-none focus-visible:outline-offset-[-0.5rem]"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn(
          "absolute inset-0 size-full cursor-grab transition-opacity duration-500 group-data-[dragging=true]/globe:cursor-grabbing",
          isReady ? "opacity-100" : "opacity-0",
        )}
      />
      {markers.map(({ id, color, label: text }) => (
        <MarkerLabel
          key={id}
          ref={(element) => {
            if (element) labelElements.current.set(id, element);
            else labelElements.current.delete(id);
          }}
          text={text}
          color={color}
          isSelected={selectedId === id}
          onClick={() => onSelect(selectedId === id ? null : id)}
        />
      ))}
    </div>
  );
}

/** Rótulo de um marcador: um botão de verdade, posicionado a cada quadro pelo canvas. */
function MarkerLabel({
  ref,
  text,
  color,
  isSelected,
  onClick,
}: {
  ref: Ref<HTMLButtonElement>;
  text: string;
  color: string;
  isSelected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={isSelected}
      onClick={onClick}
      className={cn(
        "absolute top-0 left-0 rounded-full border px-2.5 py-1 text-12 font-bold whitespace-nowrap opacity-0 shadow-[0_4px_12px_rgba(0,0,0,.35)] backdrop-blur-sm transition-opacity duration-150",
        isSelected ? "border-transparent text-canvas" : "border-line-strong bg-canvas/80 text-sand",
      )}
      style={isSelected ? { background: color } : undefined}
    >
      {text}
    </button>
  );
}
