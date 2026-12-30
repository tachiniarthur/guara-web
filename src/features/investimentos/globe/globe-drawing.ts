import type { GlobeDots } from "./globe-dots";
import type { LabelAnchor } from "./globe-labels";
import {
  DEGREE,
  GLOBE_RATIO,
  ORBIT_RADIUS_X,
  ORBIT_RADIUS_Y,
  ORBIT_TILT,
  createProjector,
  getOrbitPoint,
  type GlobeRotation,
  type ProjectedPoint,
} from "./globe-projection";
import type { GlobeOrbit, GlobePlace } from "./globe-types";

const GRID_COLOR = "#25322B";
const OUTLINE_COLOR = "#34443B";
const SPHERE_LIGHT = "#1D2B24";
const SPHERE_SHADE = "#0E1512";
const MARKER_BORDER = "#0B110E";
const SATELLITE_BORDER = "#121A16";

/** Abaixo desta profundidade o marcador está na borda do globo, quase virando para trás. */
export const MIN_MARKER_DEPTH = 0.15;
/** Transparência dos pontos da borda para o centro. */
const DEPTH_ALPHAS = [0.35, 0.6, 0.85, 1];

export type GlobeScene = {
  /** Lado do quadro, em px. */
  size: number;
  rotation: GlobeRotation;
  orbitAngle: number;
  /** `null` até os pontos dos continentes carregarem. */
  dots: GlobeDots | null;
  places: GlobePlace[];
  orbit: GlobeOrbit | undefined;
  selectedId: string | null;
  /** Fase do pulso dos marcadores, de 0 a 1 (0: parado). */
  pulse: number;
};

/** Desenha um quadro e devolve onde cada rótulo se prende. */
export function drawGlobe(ctx: CanvasRenderingContext2D, scene: GlobeScene): LabelAnchor[] {
  const { size, orbit, orbitAngle, selectedId } = scene;
  const satellite = getOrbitPoint(orbitAngle, size);
  ctx.clearRect(0, 0, size, size);
  if (orbit) {
    drawOrbit(ctx, { size, color: orbit.color, half: "back" });
    if (!satellite.isInFront) drawSatellite(ctx, { ...satellite, size, color: orbit.color });
  }
  drawSphere(ctx, size);
  drawGrid(ctx, scene);
  if (scene.dots) drawDots(ctx, scene.dots, scene);
  drawOutline(ctx, size);
  const labels = drawMarkers(ctx, scene);
  if (!orbit) return labels;

  drawOrbit(ctx, { size, color: orbit.color, half: "front" });
  if (satellite.isInFront) drawSatellite(ctx, { ...satellite, size, color: orbit.color });
  const isSelected = selectedId === orbit.id;
  return [
    ...labels,
    {
      id: orbit.id,
      x: satellite.x,
      y: satellite.y,
      // Atrás do globo o satélite some, e o rótulo também (senão encobre os países da frente).
      isVisible: satellite.isInFront || isSelected,
      opacity: 1,
      isSelected,
      prefers: "below",
    },
  ];
}

/** Metade de trás (em cima, atrás do globo) ou da frente (embaixo, na frente dele). */
function drawOrbit(
  ctx: CanvasRenderingContext2D,
  { size, color, half }: { size: number; color: string; half: "back" | "front" },
) {
  const [start, end] = half === "back" ? [Math.PI, Math.PI * 2] : [0, Math.PI];
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.rotate(ORBIT_TILT);
  ctx.beginPath();
  ctx.ellipse(0, 0, size * ORBIT_RADIUS_X, size * ORBIT_RADIUS_Y, 0, start, end);
  ctx.setLineDash([size * 0.0083, size * 0.0139]);
  ctx.lineWidth = Math.max(1, size * 0.0042);
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.7;
  ctx.stroke();
  ctx.restore();
}

function drawSatellite(
  ctx: CanvasRenderingContext2D,
  { x, y, size, color }: { x: number; y: number; size: number; color: string },
) {
  drawCircle(ctx, { x, y, radius: size * 0.022, color, border: SATELLITE_BORDER, size });
}

/** Esfera com o mesmo degradê da ilustração original. */
function drawSphere(ctx: CanvasRenderingContext2D, size: number) {
  const center = size / 2;
  const radius = size * GLOBE_RATIO;
  const gradient = ctx.createRadialGradient(
    center - radius * 0.3,
    center - radius * 0.45,
    0,
    center,
    center,
    radius * 1.25,
  );
  gradient.addColorStop(0, SPHERE_LIGHT);
  gradient.addColorStop(1, SPHERE_SHADE);
  ctx.beginPath();
  ctx.arc(center, center, radius, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();
}

/** Meridianos e paralelos a cada 30°, só a parte visível. */
function drawGrid(ctx: CanvasRenderingContext2D, { size, rotation }: GlobeScene) {
  const project = createProjector(rotation, size);
  ctx.lineWidth = Math.max(1, size * 0.0028);
  ctx.strokeStyle = GRID_COLOR;
  ctx.beginPath();
  for (let lng = -180; lng < 180; lng += 30) {
    traceVisible(ctx, -90, 90, (lat) => project(lat, lng));
  }
  for (let lat = -60; lat <= 60; lat += 30) {
    traceVisible(ctx, -180, 180, (lng) => project(lat, lng));
  }
  ctx.stroke();
}

function traceVisible(
  ctx: CanvasRenderingContext2D,
  from: number,
  to: number,
  pointAt: (degrees: number) => ProjectedPoint,
) {
  let isDrawing = false;
  for (let degrees = from; degrees <= to; degrees += 5) {
    const { x, y, z } = pointAt(degrees);
    if (z > 0) {
      if (isDrawing) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    isDrawing = z > 0;
  }
}

/**
 * Pontos de terra, agrupados por cor e por faixa de profundidade (menos trocas de estilo). São ~12
 * mil por quadro: a projeção fica no próprio laço, sem criar objetos por ponto.
 */
function drawDots(ctx: CanvasRenderingContext2D, dots: GlobeDots, { size, rotation }: GlobeScene) {
  const center = size / 2;
  const radius = size * GLOBE_RATIO;
  const dotRadius = radius * 0.0172;
  const lambda = rotation.lambda * DEGREE;
  const cosPhi = Math.cos(rotation.phi * DEGREE);
  const sinPhi = Math.sin(rotation.phi * DEGREE);
  const bandCount = DEPTH_ALPHAS.length;
  const paths: (Path2D | undefined)[] = [];
  for (let index = 0; index < dots.lng.length; index++) {
    const cosLat = dots.cosLat[index]!;
    const sinLat = dots.sinLat[index]!;
    const angle = dots.lng[index]! + lambda;
    const depth = cosLat * Math.cos(angle);
    const z = sinLat * sinPhi + depth * cosPhi;
    if (z <= 0.02) continue;
    const x = center + radius * cosLat * Math.sin(angle);
    const y = center - radius * (sinLat * cosPhi - depth * sinPhi);
    const key = dots.color[index]! * bandCount + getDepthBand(z);
    const path = (paths[key] ??= new Path2D());
    const scaled = dotRadius * (0.55 + 0.45 * Math.min(1, z * 1.6));
    path.moveTo(x + scaled, y);
    path.arc(x, y, scaled, 0, Math.PI * 2);
  }
  paths.forEach((path, key) => {
    if (!path) return;
    ctx.globalAlpha = DEPTH_ALPHAS[key % bandCount]!;
    ctx.fillStyle = dots.palette[Math.floor(key / bandCount)]!;
    ctx.fill(path);
  });
  ctx.globalAlpha = 1;
}

function getDepthBand(z: number): number {
  if (z > 0.55) return 3;
  if (z > 0.3) return 2;
  return z > 0.12 ? 1 : 0;
}

function drawOutline(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * GLOBE_RATIO, 0, Math.PI * 2);
  ctx.lineWidth = 1;
  ctx.strokeStyle = OUTLINE_COLOR;
  ctx.stroke();
}

/** Marcadores dos lugares (pulsam devagar). */
function drawMarkers(ctx: CanvasRenderingContext2D, scene: GlobeScene): LabelAnchor[] {
  const { size, rotation, places, selectedId, pulse } = scene;
  const project = createProjector(rotation, size);
  const radius = size * GLOBE_RATIO;
  return places.map((place) => {
    const { x, y, z } = project(place.lat, place.lng);
    const isVisible = z > MIN_MARKER_DEPTH;
    const isSelected = selectedId === place.id;
    if (isVisible) {
      const markerRadius = radius * (isSelected ? 0.05 : 0.04);
      if (pulse > 0) {
        ctx.beginPath();
        ctx.arc(x, y, markerRadius + radius * 0.09 * pulse, 0, Math.PI * 2);
        ctx.strokeStyle = place.color;
        ctx.globalAlpha = (1 - pulse) * 0.8;
        ctx.lineWidth = Math.max(1.5, size * 0.004);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      const { color } = place;
      drawCircle(ctx, { x, y, radius: markerRadius, color, border: MARKER_BORDER, size });
    }
    return {
      id: place.id,
      x,
      y,
      isVisible,
      opacity: Math.min(1, (z - MIN_MARKER_DEPTH) * 4),
      isSelected,
      prefers: "above",
    };
  });
}

function drawCircle(
  ctx: CanvasRenderingContext2D,
  circle: { x: number; y: number; radius: number; color: string; border: string; size: number },
) {
  ctx.beginPath();
  ctx.arc(circle.x, circle.y, circle.radius, 0, Math.PI * 2);
  ctx.fillStyle = circle.color;
  ctx.fill();
  ctx.lineWidth = Math.max(2, circle.size * 0.006);
  ctx.strokeStyle = circle.border;
  ctx.stroke();
}
