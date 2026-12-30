import { ASSET_CLASSES } from "@/lib/asset-classes";
import { EMPTY_VALUE } from "@/lib/format";

import type { AllocationProfiles, AllocationView, ClassComparison } from "./allocation-screen";

/* Carregando: a forma das telas. Os textos ficam escondidos e só guardam a altura das linhas. */

const PROFILE_KINDS: NonNullable<AllocationView["profile"]>["kind"][] = [
  "conservative",
  "moderate",
  "aggressive",
];
const PLACEHOLDER_AMOUNT = { cents: null, formatted: "R$ 00.000,00" };
const PLACEHOLDER_PERCENT = { value: null, formatted: "00,0%" };

const PLACEHOLDER_CLASSES: ClassComparison[] = ASSET_CLASSES.map((assetClass) => ({
  assetClass,
  label: "Renda variável",
  current: PLACEHOLDER_PERCENT,
  target: PLACEHOLDER_PERCENT,
  status: "aligned",
  differenceLabel: "+00,0 p.p.",
}));

const PLACEHOLDER_PROFILE: AllocationView["profile"] = {
  kind: "moderate",
  label: EMPTY_VALUE,
  answeredLabel: "00/00/0000",
};

export const PLACEHOLDER_ALLOCATION: AllocationView = {
  profile: PLACEHOLDER_PROFILE,
  total: PLACEHOLDER_AMOUNT,
  assetCountLabel: "00 ativos",
  unvaluedNote: null,
  classes: PLACEHOLDER_CLASSES.map((item) => ({
    ...item,
    value: PLACEHOLDER_AMOUNT,
    targetValue: PLACEHOLDER_AMOUNT,
    gapLabel: "faltam R$ 00.000,00",
    message: "Renda variável está 00,0 p.p. acima do alvo do seu perfil.",
  })),
  offTarget: {
    count: 0,
    countLabel: "0 de 4",
    hint: "classes a mais de 0 p.p. do alvo",
    biggest: null,
  },
};

export const PLACEHOLDER_ALLOCATION_PROFILES: AllocationProfiles = {
  countLabel: `${PROFILE_KINDS.length} perfis`,
  current: PLACEHOLDER_PROFILE,
  profiles: PROFILE_KINDS.map((kind) => ({
    kind,
    label: "Conservador",
    description: "Busca equilíbrio entre segurança e crescimento, tolerando alguma oscilação.",
    isCurrent: false,
    classes: PLACEHOLDER_CLASSES,
  })),
};
