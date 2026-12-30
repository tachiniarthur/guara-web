import { ColorSwatch } from "@/components/ui/color-swatch";
import { ASSET_CLASS_COLORS } from "@/lib/asset-classes";

import type { AllocationView, ClassComparison } from "../allocation-screen";
import { TargetBar, TargetNumbers } from "./target-bar";

/** Cabeçalho da lista: o título e a legenda da marca do alvo. */
export function ClassBarHeading({ hasTarget }: { hasTarget: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <strong className="text-14">Classe por classe</strong>
      {hasTarget && (
        <span className="inline-flex items-center gap-1.5 text-12 text-caption">
          <span aria-hidden="true" className="h-3 w-0.5 bg-sand" />
          alvo do perfil
        </span>
      )}
    </div>
  );
}

/** Classe por classe: a barra da carteira com a marca do alvo. */
export function ClassBarList({
  allocation: { classes, profile },
  stacked,
}: {
  allocation: AllocationView;
  /** Números na linha de baixo da barra (celular e tablet). */
  stacked?: boolean;
}) {
  const scale = barScale(classes);
  const comparedTo = profile ? `, sua carteira contra o alvo do perfil ${profile.label}` : "";
  return (
    <ul
      role="img"
      aria-label={`Classe por classe${comparedTo}: ${classes.map(describe).join("; ")}.`}
      className="m-0 flex list-none flex-col p-0"
    >
      {classes.map((item) => (
        <li key={item.assetClass} className="flex flex-col gap-1.5 py-2">
          <div className="flex items-center gap-2.5">
            <ColorSwatch color={ASSET_CLASS_COLORS[item.assetClass]} />
            <span className="min-w-0 grow text-14 font-semibold">{item.label}</span>
            {!stacked && <TargetNumbers comparison={item} />}
          </div>
          <TargetBar comparison={item} scale={scale} />
          {stacked && (
            <div className="flex justify-end">
              <TargetNumbers comparison={item} />
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

/** A escala das barras: a maior porcentagem (atual ou alvo), com folga. */
function barScale(classes: ClassComparison[]): number {
  const shares = classes.flatMap(({ current, target }) => [current.value ?? 0, target?.value ?? 0]);
  return Math.min(100, Math.max(10, ...shares) * 1.1);
}

function describe({ label, current, target }: ClassComparison): string {
  return `${label} ${current.formatted}${target ? ` contra ${target.formatted}` : ""}`;
}
