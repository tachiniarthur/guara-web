import type { ClassComparison } from "../allocation-screen";

/** Cor da diferença: acima do alvo em urucum, abaixo em arara, dentro da tolerância neutra. */
export function statusTextClass(status: ClassComparison["status"]): string {
  if (status === "above") return "text-urucum";
  if (status === "below") return "text-arara";
  return "text-caption";
}
