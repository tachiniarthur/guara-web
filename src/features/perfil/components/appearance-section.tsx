import { CheckboxRow } from "@/components/ui/form";
import { SegmentedTiles } from "@/components/ui/segmented-tiles";

import type { SettingsDraft } from "../use-settings-draft";

const TEXT_SIZES = [
  { value: "padrao", label: "Padrão" },
  { value: "grande", label: "Grande" },
  { value: "maior", label: "Maior" },
] as const;

/** Tamanho do texto, animações e valores escondidos (preferências deste aparelho). */
export function AppearanceSection({ draft }: { draft: SettingsDraft }) {
  const { device, editDevice } = draft;
  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-col gap-2">
        <span className="text-14 font-bold">Tamanho do texto</span>
        <SegmentedTiles
          label="Tamanho do texto"
          options={TEXT_SIZES}
          value={device.textSize}
          onValueChange={(textSize) => editDevice({ textSize })}
          itemClassName="h-10"
        />
      </div>
      <CheckboxRow
        id="reduzir-animacoes"
        label="Reduzir animações"
        isSwitch
        checked={device.reduceMotion}
        onCheckedChange={(reduceMotion) => editDevice({ reduceMotion })}
      />
      <CheckboxRow
        id="ocultar-valores"
        label="Ocultar valores ao abrir o app"
        isSwitch
        checked={device.hideValuesOnOpen}
        onCheckedChange={(hideValuesOnOpen) => editDevice({ hideValuesOnOpen })}
      />
    </div>
  );
}
