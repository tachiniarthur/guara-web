import { prefersReducedMotion } from "@/lib/reduced-motion";

import { MIN_MARKER_DEPTH, drawGlobe } from "./globe-drawing";
import { buildGlobeDots, type GlobeDots } from "./globe-dots";
import { placeLabels, type LabelAnchor } from "./globe-labels";
import {
  GLOBE_RATIO,
  clampTilt,
  createProjector,
  getRotationTo,
  type GlobeRotation,
} from "./globe-projection";
import type { GlobeOrbit, GlobePlace } from "./globe-types";

/** Graus por segundo. */
const SPIN_SPEED = 4;
const ORBIT_SPEED = 6;
/** Tempo sem mexer até o globo voltar a girar sozinho. */
const SPIN_RESUME_MS = 4_000;
/** Intervalo mínimo entre quadros no giro automático (~30 por segundo). */
const IDLE_FRAME_MS = 30;
const FOCUS_DURATION_MS = 700;
const PULSE_DURATION_MS = 2_400;
/** Quanto da velocidade sobra a cada quadro depois de soltar o globo. */
const INERTIA = 0.93;
const MIN_VELOCITY = 0.01;
const MAX_PIXEL_RATIO = 2;
/** Começa nas Américas, com um pouco mais do hemisfério norte à vista. */
const INITIAL_ROTATION: GlobeRotation = { lambda: 60, phi: 12 };
/** Começa à esquerda, na metade da frente, e anda pela frente do globo. */
const INITIAL_ORBIT_ANGLE = 170;

type GlobeOptions = {
  container: HTMLElement;
  canvas: HTMLCanvasElement;
  /** O botão HTML com o rótulo de um lugar ou da órbita. */
  getLabelElement: (id: string) => HTMLElement | undefined;
  /** Clique num marcador, ou `null` fora deles. */
  onSelect: (id: string | null) => void;
};

/** O globo desenhado no canvas; quem usa só diz o que mostrar. */
export type GlobeController = {
  setLand: (rawDots: Int16Array) => void;
  setContent: (content: { places: GlobePlace[]; orbit: GlobeOrbit | undefined }) => void;
  setSelected: (id: string | null) => void;
  focusPlace: (id: string) => void;
  rotateBy: (change: GlobeRotation) => void;
  destroy: () => void;
};

/**
 * Anima o globo só enquanto ele está na tela e respeita "reduzir movimento". O estado da animação
 * fica fora do React porque muda a cada quadro.
 */
export function createGlobeController(options: GlobeOptions): GlobeController | null {
  const { container, canvas, getLabelElement, onSelect } = options;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let places: GlobePlace[] = [];
  let orbit: GlobeOrbit | undefined;
  let selectedId: string | null = null;
  let rawDots: Int16Array | null = null;
  /** Montados no primeiro desenho: os globos escondidos (outros tamanhos de tela) não calculam. */
  let dots: GlobeDots | null = null;

  const rotation = { ...INITIAL_ROTATION };
  let velocity: GlobeRotation = { lambda: 0, phi: 0 };
  let focus: { from: GlobeRotation; to: GlobeRotation; startedAt: number } | null = null;
  let orbitAngle = INITIAL_ORBIT_ANGLE;
  let isDragging = false;
  /** Mouse sobre o globo ou foco dentro dele: o giro automático pausa para facilitar o clique. */
  let isHovered = false;
  let lastInteraction = 0;

  let size = 0;
  let pixelRatio = 1;
  let frame = 0;
  let isRunning = false;
  let isOnScreen = true;
  let lastFrame = performance.now();
  /** Tamanho de cada rótulo, medido uma vez: medir a cada quadro forçaria o layout da página. */
  let labelSizes = new WeakMap<HTMLElement, { width: number; height: number }>();

  function render() {
    if (!ctx || !size) return;
    if (rawDots && !dots) dots = buildGlobeDots(rawDots, places);
    const now = performance.now();
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const labels = drawGlobe(ctx, {
      size,
      rotation,
      orbitAngle,
      dots,
      places,
      orbit,
      selectedId,
      pulse: prefersReducedMotion() ? 0 : (now % PULSE_DURATION_MS) / PULSE_DURATION_MS,
    });
    moveLabels(labels);
  }

  function moveLabels(labels: LabelAnchor[]) {
    const positions = placeLabels(labels, (id) => measureLabel(getLabelElement(id)));
    for (const { id, opacity } of labels) {
      const element = getLabelElement(id);
      if (!element) continue;
      const position = positions.get(id);
      if (position) element.style.transform = `translate(${position.left}px, ${position.top}px)`;
      element.style.opacity = position ? String(opacity) : "0";
      element.style.pointerEvents = position ? "auto" : "none";
      element.tabIndex = position ? 0 : -1;
      element.setAttribute("aria-hidden", position ? "false" : "true");
    }
  }

  function measureLabel(element: HTMLElement | undefined) {
    if (!element) return { width: 0, height: 0 };
    const known = labelSizes.get(element);
    if (known?.width) return known;
    const measured = { width: element.offsetWidth, height: element.offsetHeight };
    labelSizes.set(element, measured);
    return measured;
  }

  const hasInertia = () =>
    Math.abs(velocity.lambda) > MIN_VELOCITY || Math.abs(velocity.phi) > MIN_VELOCITY;
  const isBusy = () => isDragging || focus !== null || hasInertia();
  const canAnimate = () => isOnScreen && !document.hidden;

  function scheduleFrame(shouldContinue: boolean) {
    isRunning = shouldContinue;
    if (shouldContinue) frame = requestAnimationFrame(tick);
  }

  function tick(now: number) {
    // Girando sozinho, 30 quadros por segundo bastam: a 60, cada ponto andava ~0,3 px por quadro.
    // Arrastando, com inércia ou indo até um país, continua a cada quadro.
    if (!isBusy() && now - lastFrame < IDLE_FRAME_MS) return scheduleFrame(canAnimate());

    const elapsedSeconds = Math.min(64, now - lastFrame) / 1000;
    lastFrame = now;
    if (focus) moveTowardsFocus(focus, now);
    else if (!isDragging) spin(elapsedSeconds, now);
    // Satélite: uma volta por minuto; para enquanto ele está selecionado.
    const isOrbitSelected = orbit !== undefined && selectedId === orbit.id;
    if (!prefersReducedMotion() && !isOrbitSelected) {
      orbitAngle = (orbitAngle - ORBIT_SPEED * elapsedSeconds + 360) % 360;
    }
    render();
    // Com "reduzir movimento" e nada acontecendo, o quadro fica parado até a próxima interação.
    scheduleFrame(canAnimate() && (!prefersReducedMotion() || isBusy()));
  }

  function moveTowardsFocus({ from, to, startedAt }: NonNullable<typeof focus>, now: number) {
    const progress = Math.min(1, (now - startedAt) / FOCUS_DURATION_MS);
    const eased = 1 - (1 - progress) ** 3;
    rotation.lambda = from.lambda + (to.lambda - from.lambda) * eased;
    rotation.phi = from.phi + (to.phi - from.phi) * eased;
    if (progress >= 1) focus = null;
  }

  function spin(elapsedSeconds: number, now: number) {
    if (hasInertia()) {
      rotation.lambda += velocity.lambda;
      rotation.phi = clampTilt(rotation.phi + velocity.phi);
      velocity = { lambda: velocity.lambda * INERTIA, phi: velocity.phi * INERTIA };
      return;
    }
    const isIdle = now - lastInteraction > SPIN_RESUME_MS;
    if (isIdle && !isHovered && !selectedId && !prefersReducedMotion()) {
      rotation.lambda += SPIN_SPEED * elapsedSeconds;
    }
  }

  function start() {
    if (isRunning || !canAnimate()) return;
    lastFrame = performance.now();
    scheduleFrame(true);
  }

  function stopMoving() {
    focus = null;
    velocity = { lambda: 0, phi: 0 };
    lastInteraction = performance.now();
  }

  function resize() {
    labelSizes = new WeakMap();
    size = container.getBoundingClientRect().width;
    pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    canvas.width = Math.round(size * pixelRatio);
    canvas.height = Math.round(size * pixelRatio);
    render();
  }

  /** O marcador visível mais próximo do ponto clicado, se houver um perto. */
  function findPlaceAt(event: PointerEvent): string | null {
    const bounds = canvas.getBoundingClientRect();
    const project = createProjector(rotation, size);
    let nearest: { id: string; distance: number } | null = null;
    for (const place of places) {
      const { x, y, z } = project(place.lat, place.lng);
      if (z <= MIN_MARKER_DEPTH) continue;
      const distance = Math.hypot(
        x - (event.clientX - bounds.left),
        y - (event.clientY - bounds.top),
      );
      if (distance < size * 0.08 && (!nearest || distance < nearest.distance)) {
        nearest = { id: place.id, distance };
      }
    }
    return nearest?.id ?? null;
  }

  const events = new AbortController();
  const { signal } = events;

  // Arrastar para girar (mouse e toque; o toque vertical continua rolando a página).
  const pointer = { x: 0, y: 0, hasMoved: false };
  function onPointerDown(event: PointerEvent) {
    stopMoving();
    isDragging = true;
    Object.assign(pointer, { x: event.clientX, y: event.clientY, hasMoved: false });
    canvas.setPointerCapture(event.pointerId);
    container.dataset.dragging = "true";
    start();
  }
  function onPointerMove(event: PointerEvent) {
    if (!isDragging) return;
    // O ponto sob o dedo acompanha o dedo.
    const degreesPerPixel = 180 / (Math.PI * size * GLOBE_RATIO);
    const deltaX = event.clientX - pointer.x;
    const deltaY = event.clientY - pointer.y;
    if (Math.abs(deltaX) + Math.abs(deltaY) > 2) pointer.hasMoved = true;
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    velocity = { lambda: deltaX * degreesPerPixel, phi: deltaY * degreesPerPixel };
    rotation.lambda += velocity.lambda;
    rotation.phi = clampTilt(rotation.phi + velocity.phi);
    lastInteraction = performance.now();
  }
  function onPointerUp(event: PointerEvent) {
    isDragging = false;
    lastInteraction = performance.now();
    if (prefersReducedMotion()) velocity = { lambda: 0, phi: 0 };
    delete container.dataset.dragging;
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    if (!pointer.hasMoved) onSelect(findPlaceAt(event));
    start();
  }
  canvas.addEventListener("pointerdown", onPointerDown, { signal });
  canvas.addEventListener("pointermove", onPointerMove, { signal });
  canvas.addEventListener("pointerup", onPointerUp, { signal });
  canvas.addEventListener("pointercancel", onPointerUp, { signal });

  const pause = () => (isHovered = true);
  container.addEventListener("pointerenter", pause, { signal });
  container.addEventListener("focusin", pause, { signal });
  container.addEventListener(
    "pointerleave",
    () => (isHovered = container.contains(document.activeElement)),
    { signal },
  );
  container.addEventListener(
    "focusout",
    ({ relatedTarget }) => {
      const staysInside = relatedTarget instanceof Node && container.contains(relatedTarget);
      if (!staysInside) isHovered = false;
    },
    { signal },
  );
  document.addEventListener("visibilitychange", start, { signal });
  reducedMotionQuery.addEventListener("change", start, { signal });

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  const visibilityObserver = new IntersectionObserver((entries) => {
    isOnScreen = entries.at(-1)?.isIntersecting ?? false;
    start();
  });
  visibilityObserver.observe(container);

  resize();
  start();

  return {
    setLand(raw) {
      rawDots = raw;
      dots = null;
      render();
    },
    setContent(content) {
      ({ places, orbit } = content);
      dots = null;
      labelSizes = new WeakMap();
      render();
    },
    setSelected(id) {
      selectedId = id;
      render();
    },
    focusPlace(id) {
      const place = places.find((candidate) => candidate.id === id);
      if (!place) return;
      const to = getRotationTo(place, rotation);
      stopMoving();
      if (prefersReducedMotion()) Object.assign(rotation, to);
      else focus = { from: { ...rotation }, to, startedAt: performance.now() };
      render();
      start();
    },
    rotateBy({ lambda, phi }) {
      stopMoving();
      rotation.lambda += lambda;
      rotation.phi = clampTilt(rotation.phi + phi);
      render();
      start();
    },
    destroy() {
      cancelAnimationFrame(frame);
      isRunning = false;
      isOnScreen = false;
      events.abort();
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
    },
  };
}
