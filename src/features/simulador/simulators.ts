import type { IconName } from "@/components/ui/icon";

export type SimulationKind = "retirement" | "goal" | "spending_cut";

type Simulator = {
  kind: SimulationKind;
  href: string;
  label: string;
  /** No celular, onde as três abas dividem uma linha. */
  shortLabel: string;
  subtitle: string;
  icon: IconName;
};

/** As três abas do Simulador, na ordem da tela. */
export const SIMULATORS: Simulator[] = [
  {
    kind: "retirement",
    href: "/simulador",
    label: "Aposentadoria",
    shortLabel: "Aposentadoria",
    subtitle: "Cenários com os seus números reais",
    icon: "loader",
  },
  {
    kind: "goal",
    href: "/simulador/objetivo",
    label: "Juntar para um objetivo",
    shortLabel: "Objetivo",
    subtitle: "Planeje um objetivo com prazo e valor",
    icon: "target",
  },
  {
    kind: "spending_cut",
    href: "/simulador/corte",
    label: "Cortar um gasto",
    shortLabel: "Cortar gasto",
    subtitle: "Veja quanto um corte rende ao longo do tempo",
    icon: "trending-up",
  },
];

export function getSimulator(kind: SimulationKind): Simulator {
  return SIMULATORS.find((simulator) => simulator.kind === kind)!;
}
