import { chartColors } from "@/components/charts/primitives";

import type { CountryExposure } from "./investments-screen";
import type { GlobeOrbit, GlobePlace } from "./globe/globe-types";

type CountryLook = {
  color: string;
  dotClass: string;
  textClass: string;
  /** Onde o globo marca o país (o centro financeiro) e o código ISO 3166 numérico. */
  marker: { iso: number; lat: number; lng: number; city: string } | null;
};

const COUNTRY_LOOKS: Record<string, CountryLook> = {
  BR: {
    color: chartColors.tucano,
    dotClass: "bg-tucano",
    textClass: "text-tucano",
    marker: { iso: 76, lat: -23.55, lng: -46.63, city: "São Paulo" },
  },
  US: {
    color: chartColors.arara,
    dotClass: "bg-arara",
    textClass: "text-arara",
    marker: { iso: 840, lat: 40.71, lng: -74.01, city: "Nova York" },
  },
};

const DEFAULT_LOOK: CountryLook = {
  color: chartColors.folha,
  dotClass: "bg-folha",
  textClass: "text-folha",
  marker: null,
};

/** Cor e marcador de um país; sem país (cripto) ou sem marcador, fica na órbita do globo. */
export function countryLook({ code }: CountryExposure): CountryLook {
  return (code !== null && COUNTRY_LOOKS[code]) || DEFAULT_LOOK;
}

/** Identificador do país na lista e no globo. */
export function countryId({ code }: CountryExposure): string {
  return code ?? "none";
}

/** Os marcadores do globo, a órbita (o que não tem lugar nele) e a descrição para leitores de tela. */
export function toGlobe(countries: CountryExposure[]): {
  places: GlobePlace[];
  orbit: GlobeOrbit | undefined;
  description: string;
} {
  const places = countries.flatMap((country) => {
    const { marker, color } = countryLook(country);
    if (!marker) return [];
    const label = `${country.name} · ${country.sharePct}%`;
    return [{ ...marker, id: countryId(country), color, label }];
  });
  const stateless = countries.find((country) => !countryLook(country).marker);
  const orbit = stateless && {
    id: countryId(stateless),
    color: countryLook(stateless).color,
    label: `${stateless.assets[0]?.name ?? stateless.name} · ${stateless.sharePct}%`,
  };
  return {
    places,
    orbit,
    description: `Globo com a exposição por país: ${describeCountries(countries)}.`,
  };
}

export function describeCountries(countries: CountryExposure[]): string {
  return countries.map(({ name, sharePct }) => `${name} ${sharePct}%`).join(", ");
}
