import type { IconName } from "@/components/ui/icon";
import { IconRowList } from "@/components/ui/icon-row-list";

import type { ProfileOption } from "../investor-profile";

type Effect = ProfileOption["effects"][number];

const EFFECT_ICONS: Record<Effect["kind"], IconName> = {
  comparison: "target",
  off_target: "alert-triangle",
  no_action: "shield-check",
};

/** O que o perfil escolhido muda no app. */
export function ProfileEffects({ effects }: { effects: Effect[] }) {
  return (
    <IconRowList
      items={effects.map((effect) => ({ ...effect, icon: EFFECT_ICONS[effect.kind] }))}
    />
  );
}
