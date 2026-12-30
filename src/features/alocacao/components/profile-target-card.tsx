import { ColorSwatch } from "@/components/ui/color-swatch";
import { Panel } from "@/components/ui/panel";
import { ASSET_CLASS_COLORS } from "@/lib/asset-classes";
import { cn } from "@/lib/utils";

import type { ProfileTarget } from "../allocation-screen";
import { TargetBar, TargetNumbers } from "./target-bar";

/** Carteira-alvo de um perfil do questionário, com a carteira de hoje ao lado. */
export function ProfileTargetCard({
  profile: { label, description, isCurrent, classes },
}: {
  profile: ProfileTarget;
}) {
  return (
    <Panel className={cn("gap-3 p-5", isCurrent && "border-tucano")}>
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="m-0 font-display text-20 font-bold">{label}</h2>
        {isCurrent && <span className="text-13 font-bold text-tucano">Seu perfil</span>}
      </div>
      <p className="m-0 text-14 leading-[1.5] text-mist">{description}</p>
      <ul className="m-0 flex list-none flex-col gap-1 p-0">
        {classes.map((item) => (
          <li key={item.assetClass} className="flex flex-col gap-1.5 py-1.5">
            <div className="flex items-center gap-2.5">
              <ColorSwatch color={ASSET_CLASS_COLORS[item.assetClass]} />
              <span className="min-w-0 grow text-14 font-semibold">{item.label}</span>
              <TargetNumbers comparison={item} />
            </div>
            <TargetBar comparison={item} scale={100} />
          </li>
        ))}
      </ul>
    </Panel>
  );
}
