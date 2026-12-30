import type { ProfileKind, ProfileOption, ProfileResultData } from "./investor-profile";

/* Resposta de `POST /v1/screens/investor-profile/result` para os testes. */

const percent = (value: number) => ({ value, formatted: `${value}%` });

function profile(
  kind: ProfileKind,
  label: string,
  [fixedIncome, equities, realEstate, alternatives]: [number, number, number, number],
): ProfileOption {
  return {
    kind,
    label,
    description: `Descrição do ${label}.`,
    riskShare: percent(equities + alternatives),
    targets: [
      { assetClass: "fixed_income", label: "Renda fixa", share: percent(fixedIncome) },
      { assetClass: "equities", label: "Renda variável", share: percent(equities) },
      { assetClass: "real_estate", label: "Imobiliário", share: percent(realEstate) },
      { assetClass: "alternatives", label: "Alternativos", share: percent(alternatives) },
    ],
    effects: [{ kind: "comparison", title: "Alocação", text: `Compara com o ${label}.` }],
  };
}

const PROFILES = [
  profile("conservative", "Conservador", [75, 10, 10, 5]),
  profile("moderate", "Moderado", [50, 30, 12, 8]),
  profile("aggressive", "Arrojado", [30, 45, 12, 13]),
];

export const profileResultMock: ProfileResultData = {
  suggested: "moderate",
  answers: [
    { label: "Objetivo", value: "Crescer no longo prazo" },
    { label: "Prazo", value: "3 a 10 anos" },
  ],
  profiles: PROFILES,
  comparisons: PROFILES.flatMap((from) =>
    PROFILES.filter((to) => to !== from).map((to) => ({
      from: from.kind,
      to: to.kind,
      isRiskier: (to.riskShare.value ?? 0) > (from.riskShare.value ?? 0),
      differences: to.targets.map((target, index) => ({
        assetClass: target.assetClass,
        points: (target.share.value ?? 0) - (from.targets[index]?.share.value ?? 0),
      })),
    })),
  ),
  change: { isSameProfile: false, message: [{ text: "Moderado", isEmphasized: true }] },
};
