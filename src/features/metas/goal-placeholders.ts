import type { GoalsScreenData, GoalView } from "./goals-screen";

/*
 * Carregando: a forma das telas de metas. Os textos ficam escondidos e só guardam a altura de cada
 * linha; por isso têm o comprimento dos reais, para quebrar nas mesmas linhas.
 */
const placeholderMoney = (formatted: string) => ({ cents: null, formatted });

export const PLACEHOLDER_GOAL: GoalView = {
  id: "",
  name: "Nome da meta",
  source: "manual",
  sourceLabel: "Valor informado por você",
  status: "in_progress",
  statusLabel: "Em andamento",
  saved: placeholderMoney("R$ 00.000"),
  target: placeholderMoney("R$ 00.000"),
  remaining: placeholderMoney("R$ 0.000,00"),
  progressPct: 0,
  monthlyLabel: "R$ 0.000/mês",
  dueLabel: "até mmm/aaaa",
  targetDateLabel: "00/00/0000",
  timeLeftLabel: "faltam 0 meses",
  targetToday: placeholderMoney("R$ 00.000,00"),
  milestones: [
    { percent: 25, title: "25% da meta", isReached: false },
    { percent: 50, title: "50% da meta", isReached: false },
    { percent: 75, title: "75% da meta", isReached: false },
    { percent: 100, title: "Meta completa", isReached: false },
  ],
  positions: [],
  unvaluedPositionsNote: null,
  assumptions: [
    { label: "Rendimento estimado", value: "00,00% ao ano" },
    { label: "Inflação estimada", value: "0,00% ao ano" },
  ],
  assumptionsReason:
    "Prazo de 0 meses (até 5 anos): rentabilidade padrão pelo CDI atual, de 00,00% ao ano.",
  disclaimer:
    "Estimativa a partir das premissas informadas, não promessa de retorno. Rentabilidade e inflação mudam com o tempo e o resultado real pode ser bem diferente. A conta não considera imposto de renda nem taxas e não é recomendação de nenhum investimento.",
  createdLabel: "Criada em 00/00/0000",
  form: {
    name: "",
    targetCents: 0,
    targetDate: "",
    progressSource: "manual",
    currentAmountCents: null,
    positionIds: [],
  },
};

const PLACEHOLDER_GOAL_COUNT = 3;

export const PLACEHOLDER_GOALS_SCREEN: GoalsScreenData = {
  goals: Array.from({ length: PLACEHOLDER_GOAL_COUNT }, (_, index) => ({
    ...PLACEHOLDER_GOAL,
    id: `carregando-${index}`,
  })),
  summary: {
    saved: placeholderMoney("—"),
    plannedMonthlyLabel: "—",
    plannedMonthlyNote: "para — metas em andamento",
    monthBalance: placeholderMoney("—"),
    monthBalanceNote: "em —",
    tip: "Uma meta já foi atingida. A mais próxima é Nome da meta aqui, até mmm/aaaa: pede cerca de R$ 000 por mês.",
  },
  usage: { label: "", canCreate: true, limitNote: null },
};
