/** Raio do globo e da órbita em relação ao lado do quadro (igual à ilustração original). */
export const GLOBE_RATIO = 0.4;
export const ORBIT_RADIUS_X = 0.472;
export const ORBIT_RADIUS_Y = 0.144;

export const DEGREE = Math.PI / 180;
export const ORBIT_TILT = -18 * DEGREE;
const MAX_TILT = 65;

/** Para onde o globo está virado, em graus. */
export type GlobeRotation = {
  /** Menos a longitude no centro. */
  lambda: number;
  /** Latitude no centro. */
  phi: number;
};

export type ProjectedPoint = {
  x: number;
  y: number;
  /** Maior que zero: no lado visível. */
  z: number;
};

/** Projeta latitude e longitude (em graus) no quadro de lado `size`. */
export function createProjector({ lambda, phi }: GlobeRotation, size: number) {
  const rotation = lambda * DEGREE;
  const cosPhi = Math.cos(phi * DEGREE);
  const sinPhi = Math.sin(phi * DEGREE);
  const radius = size * GLOBE_RATIO;
  const center = size / 2;
  return (lat: number, lng: number): ProjectedPoint => {
    const cosLat = Math.cos(lat * DEGREE);
    const sinLat = Math.sin(lat * DEGREE);
    const angle = lng * DEGREE + rotation;
    const depth = cosLat * Math.cos(angle);
    return {
      x: center + radius * cosLat * Math.sin(angle),
      y: center - radius * (sinLat * cosPhi - depth * sinPhi),
      z: sinLat * sinPhi + depth * cosPhi,
    };
  };
}

/** Onde o satélite está na órbita, e se passa pela frente do globo. */
export function getOrbitPoint(angleDegrees: number, size: number) {
  const angle = angleDegrees * DEGREE;
  const x = size * ORBIT_RADIUS_X * Math.cos(angle);
  const y = size * ORBIT_RADIUS_Y * Math.sin(angle);
  const center = size / 2;
  return {
    x: center + x * Math.cos(ORBIT_TILT) - y * Math.sin(ORBIT_TILT),
    y: center + x * Math.sin(ORBIT_TILT) + y * Math.cos(ORBIT_TILT),
    isInFront: Math.sin(angle) > 0,
  };
}

/** Os polos nunca viram para a frente. */
export function clampTilt(phi: number): number {
  return Math.max(-MAX_TILT, Math.min(MAX_TILT, phi));
}

/** A rotação que centraliza um lugar, pelo caminho mais curto. */
export function getRotationTo(
  { lat, lng }: { lat: number; lng: number },
  { lambda }: GlobeRotation,
): GlobeRotation {
  return { lambda: lambda + wrapDegrees(-lng - lambda), phi: clampTilt(lat * 0.8) };
}

/** Leva o ângulo para o intervalo [−180, 180). */
function wrapDegrees(degrees: number): number {
  return ((((degrees + 180) % 360) + 360) % 360) - 180;
}
