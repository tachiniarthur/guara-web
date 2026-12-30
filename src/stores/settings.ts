import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type TextSize = "padrao" | "grande" | "maior";

/** Preferências deste aparelho. Só mudam ao tocar em "Salvar alterações" em Configurações. */
export type DeviceSettings = {
  textSize: TextSize;
  reduceMotion: boolean;
  /** Abre o app com os valores escondidos ("R$ •••"). */
  hideValuesOnOpen: boolean;
  /** Só no protótipo: o site ainda não entra com biometria. */
  biometrics: boolean;
};

export const defaultSettings: DeviceSettings = {
  textSize: "padrao",
  reduceMotion: false,
  hideValuesOnOpen: false,
  biometrics: true,
};

/** Escala do texto (e do layout em rem) por tamanho escolhido. */
export const textScale: Record<TextSize, number> = { padrao: 1, grande: 1.1, maior: 1.2 };

type SettingsState = DeviceSettings & { save: (changes: Partial<DeviceSettings>) => void };

/**
 * Preferências guardadas neste navegador, porque valem para o aparelho e não para a conta. As de
 * aviso ficam na API (`lib/notification-settings.ts`).
 */
export const useSettings = create<SettingsState>()(
  persist((set) => ({ ...defaultSettings, save: (changes) => set(changes) }), {
    name: "guara-settings",
    storage: createJSONStorage(() => localStorage),
  }),
);
