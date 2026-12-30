"use client";

import { ShareDonut, type DonutSize } from "@/components/charts/share-donut";
import { ColorSwatch } from "@/components/ui/color-swatch";
import { ASSET_CLASS_COLORS } from "@/lib/asset-classes";
import { cn } from "@/lib/utils";

import type { ProfileOption, ProfileTarget } from "../investor-profile";
import { TweenPercent } from "./tween-percent";

/** Rosca com a carteira-alvo do perfil. */
export function TargetDonut({
  profile,
  dims,
}: {
  profile: Pick<ProfileOption, "label" | "targets">;
  dims: DonutSize;
}) {
  const spokenTargets = profile.targets
    .map((target) => `${target.label} ${target.share.formatted}`)
    .join(", ");
  return (
    <ShareDonut
      arcs={profile.targets.map((target) => ({
        id: target.assetClass,
        color: ASSET_CLASS_COLORS[target.assetClass],
        value: target.share.value ?? 0,
      }))}
      dims={dims}
      caption="Alvo"
      value={profile.label}
      label={`Carteira-alvo do perfil ${profile.label}: ${spokenTargets}`}
    />
  );
}

/** Percentual-alvo de cada classe, com a cor dela. */
export function TargetList({
  targets,
  rowClassName = "py-2 text-14",
}: {
  targets: ProfileTarget[];
  rowClassName?: string;
}) {
  return (
    <ul className="m-0 w-full min-w-0 grow list-none p-0">
      {targets.map((target) => (
        <li
          key={target.assetClass}
          className={cn(
            "flex items-center gap-2.5 border-b border-line last:border-b-0",
            rowClassName,
          )}
        >
          <ColorSwatch color={ASSET_CLASS_COLORS[target.assetClass]} />
          <span className="min-w-0 grow">{target.label}</span>
          <strong className="tabular-nums">
            <TweenPercent percent={target.share} />
          </strong>
        </li>
      ))}
    </ul>
  );
}
