"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { CardBody, CardNote } from "@/components/states/screen-state-context";
import { Icon } from "@/components/ui/icon";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { barWidth } from "@/lib/bar-width";
import { cn } from "@/lib/utils";

import { countryId, countryLook, describeCountries, toGlobe } from "../country-places";
import { InteractiveGlobe } from "../globe/interactive-globe";
import type { CountryExposure, Exposure } from "../investments-screen";
import { positionHref } from "../position-href";

type Variant = "desktop" | "tablet" | "mobile";

/** Exposição por país: globo interativo (arrastar para girar), barra e lista. */
export function WorldCard({
  exposure: { countries, abroadPct },
  variant,
}: {
  exposure: Exposure;
  variant: Variant;
}) {
  const isDesktop = variant === "desktop";
  const isMobile = variant === "mobile";
  // O globo se refaz quando os marcadores mudam: a mesma lista precisa dar os mesmos objetos.
  const { places, orbit, description } = useMemo(() => toGlobe(countries), [countries]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [focus, setFocus] = useState<{ id: string; key: number } | null>(null);

  function selectPlace(id: string | null) {
    setSelectedId(id);
    if (id && places.some((place) => place.id === id)) {
      setFocus((current) => ({ id, key: (current?.key ?? 0) + 1 }));
    }
  }

  const globe = (
    <div
      className={cn(
        "mx-auto flex w-full flex-col items-center gap-2",
        isDesktop ? "max-w-[27.5rem]" : "max-w-[18.75rem]",
      )}
    >
      <InteractiveGlobe
        places={places}
        orbit={orbit}
        selectedId={selectedId}
        onSelect={selectPlace}
        focusId={focus?.id}
        focusKey={focus?.key}
        label={description}
      />
      <span className="flex items-center gap-1.5 text-12 text-caption">
        <Icon name="refresh" size={14} />
        Arraste para girar · toque num país{isDesktop && " para ver os ativos"}
      </span>
    </div>
  );
  const details = (
    <>
      <ExposureBar countries={countries} />
      <CountryList
        countries={countries}
        selectedId={selectedId}
        onSelect={selectPlace}
        variant={variant}
      />
      <DiversificationNote abroadPct={abroadPct} isDesktop={isDesktop} />
    </>
  );

  return (
    <Panel className={cn("gap-3.5", isMobile && "p-4")}>
      <PanelHeader
        title="Onde seu dinheiro está no mundo"
        subtitle={<CardNote>Exposição dos seus investimentos por país</CardNote>}
        titleClassName={isMobile ? "text-18" : undefined}
      />
      <CardBody className="grow gap-3.5">
        {isMobile ? (
          <>
            <div className="px-3">{globe}</div>
            {details}
          </>
        ) : (
          <div className="grid grow grid-cols-2 items-center gap-6">
            <div className="min-w-0">{globe}</div>
            <div className="flex min-w-0 flex-col gap-3.5">{details}</div>
          </div>
        )}
      </CardBody>
    </Panel>
  );
}

function ExposureBar({ countries }: { countries: CountryExposure[] }) {
  return (
    <div
      role="img"
      aria-label={describeCountries(countries)}
      className="flex h-3 origin-left animate-grow-x gap-0.5 overflow-hidden rounded-full"
    >
      {countries.map((country) => (
        <span
          key={countryId(country)}
          className={countryLook(country).dotClass}
          style={{ width: barWidth(country.sharePct) }}
        />
      ))}
    </div>
  );
}

function CountryList({
  countries,
  selectedId,
  onSelect,
  variant,
}: {
  countries: CountryExposure[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  variant: Variant;
}) {
  return (
    <ul className="m-0 list-none p-0">
      {countries.map((country) => {
        const id = countryId(country);
        const isSelected = selectedId === id;
        return (
          <li key={id} className="border-b border-line">
            <CountryButton
              country={country}
              isSelected={isSelected}
              isDesktop={variant === "desktop"}
              onClick={() => onSelect(isSelected ? null : id)}
              controls={`ativos-${variant}-${id}`}
            />
            {isSelected && (
              <div id={`ativos-${variant}-${id}`}>
                <CountryAssets country={country} isDesktop={variant === "desktop"} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function CountryButton({
  country,
  isSelected,
  isDesktop,
  onClick,
  controls,
}: {
  country: CountryExposure;
  isSelected: boolean;
  isDesktop: boolean;
  onClick: () => void;
  controls: string;
}) {
  const { dotClass, textClass } = countryLook(country);
  return (
    <button
      type="button"
      aria-expanded={isSelected}
      aria-controls={controls}
      onClick={onClick}
      className={cn(
        "-mx-2 flex w-[calc(100%+1rem)] items-center gap-3 rounded-tile border-none bg-transparent px-2 py-3 text-left text-sand hover:bg-shade",
        isSelected && "bg-shade",
      )}
    >
      <span aria-hidden="true" className={cn("size-3 shrink-0 rounded-full", dotClass)} />
      <span className="flex min-w-0 grow flex-col leading-[1.35]">
        <strong className={isDesktop ? "text-15" : "text-14"}>{country.name}</strong>
        <span className={cn("text-caption", isDesktop ? "text-13" : "text-12")}>
          {country.detail}
        </span>
      </span>
      <span className="flex flex-col items-end leading-[1.35]">
        <strong
          className={cn("font-display tabular-nums", textClass, isDesktop ? "text-20" : "text-19")}
        >
          {country.sharePct}%
        </strong>
        <span
          className={cn(
            "whitespace-nowrap text-mist tabular-nums",
            isDesktop ? "text-13" : "text-12",
          )}
        >
          {country.value.formatted}
        </span>
      </span>
    </button>
  );
}

/** As maiores posições da pessoa naquele país (abre no item escolhido da lista). */
function CountryAssets({ country, isDesktop }: { country: CountryExposure; isDesktop: boolean }) {
  return (
    <div className="flex flex-col gap-1 pb-3 pl-6">
      <span className={cn("text-caption", isDesktop ? "text-13" : "text-12")}>
        {countryLook(country).marker?.city ?? "Sem país definido (ex.: cripto)"}
      </span>
      <ul className="m-0 flex list-none flex-col p-0">
        {country.assets.map(({ id, name, value }) => (
          <li key={id}>
            <Link
              href={positionHref(id)}
              className={cn(
                "flex min-h-9 items-center gap-2 border-t border-line text-sand no-underline first:border-t-0 hover:text-tucano",
                isDesktop ? "text-14" : "text-13",
              )}
            >
              <span className="min-w-0 grow truncate">{name}</span>
              <span className="shrink-0 text-mist tabular-nums">{value.formatted}</span>
              <Icon name="chevron-right" size={14} className="shrink-0 text-caption" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Sem nada avaliado não dá para dizer quanto está fora: a frase some. */
function DiversificationNote({
  abroadPct,
  isDesktop,
}: {
  abroadPct: number | null;
  isDesktop: boolean;
}) {
  if (abroadPct === null) return null;
  return (
    <p className={cn("m-0 leading-normal text-mist", isDesktop ? "text-14" : "text-13")}>
      {abroadPct > 0 ? (
        <>
          <strong className="text-sand">{abroadPct}%</strong> do que você investiu não depende só da
          economia brasileira. Isso ajuda a diversificar o risco.
        </>
      ) : (
        "Tudo o que você investiu depende da economia brasileira. Ativos de fora ajudam a diversificar o risco."
      )}
    </p>
  );
}
