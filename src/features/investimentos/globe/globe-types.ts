/** Um lugar marcado no globo (país onde o usuário tem investimentos). */
export type GlobePlace = {
  id: string;
  /** País (ISO 3166 numérico): os pontos dele ganham a cor do lugar. */
  iso: number;
  lat: number;
  lng: number;
  color: string;
  /** Texto curto do marcador (ex.: "Brasil · 82%"). */
  label: string;
};

/** Investimento sem país (ex.: cripto), mostrado na órbita ao redor do globo. */
export type GlobeOrbit = { id: string; color: string; label: string };
