import { ApiError, isPlanLimitError } from "@/lib/api";

/** O texto do erro de criar, corrigir ou excluir uma meta. */
export function getGoalErrorText(error: unknown): string {
  if (isPlanLimitError(error)) return getPlanLimitText(error);
  return error instanceof ApiError ? error.message : "Não deu para salvar. Tente de novo.";
}

function getPlanLimitText(error: ApiError): string {
  const limit = readPlanLimit(error.details);
  if (limit === null) return "Metas fazem parte de outro plano. Veja os planos em Meu perfil.";
  const goals = limit === 1 ? "1 meta" : `${limit} metas`;
  return `Seu plano permite até ${goals}. Exclua uma meta ou veja os planos em Meu perfil.`;
}

/** Quantas metas o plano permite, quando a recusa diz (`details.limit`). */
function readPlanLimit(details: unknown): number | null {
  if (typeof details !== "object" || details === null || !("limit" in details)) return null;
  return typeof details.limit === "number" ? details.limit : null;
}
