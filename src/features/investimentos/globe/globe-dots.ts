import { DEGREE } from "./globe-projection";
import type { GlobePlace } from "./globe-types";

const LAND_COLOR = "#4A5E52";

/** Os pontos de terra, já em seno e cosseno: são ~12 mil, lidos a cada quadro. */
export type GlobeDots = {
  cosLat: Float32Array;
  sinLat: Float32Array;
  lng: Float32Array;
  /** Índice da cor de cada ponto em `palette` (0 = terra, sem investimento). */
  color: Uint8Array;
  palette: string[];
};

/** `raw`: trincas de latitude×10, longitude×10 e país (`dots.ts`). */
export function buildGlobeDots(raw: Int16Array, places: GlobePlace[]): GlobeDots {
  const count = raw.length / 3;
  const palette = [LAND_COLOR];
  const colorByCountry = new Map<number, number>();
  for (const { color, iso } of places) {
    const known = palette.indexOf(color);
    colorByCountry.set(iso, known >= 0 ? known : palette.push(color) - 1);
  }
  const dots: GlobeDots = {
    cosLat: new Float32Array(count),
    sinLat: new Float32Array(count),
    lng: new Float32Array(count),
    color: new Uint8Array(count),
    palette,
  };
  for (let index = 0; index < count; index++) {
    const lat = (raw[index * 3]! / 10) * DEGREE;
    dots.cosLat[index] = Math.cos(lat);
    dots.sinLat[index] = Math.sin(lat);
    dots.lng[index] = (raw[index * 3 + 1]! / 10) * DEGREE;
    dots.color[index] = colorByCountry.get(raw[index * 3 + 2]!) ?? 0;
  }
  return dots;
}
