import { EMPTY_VALUE, formatDate } from "@/lib/format";

export function greeting(now: Date): string {
  const hour = Number(formatDate(now, "H"));
  if (hour < 12) return "Bom dia";
  if (hour < 18) return "Boa tarde";
  return "Boa noite";
}

/** "Oi, Marina": a saudação com o primeiro nome; sem nome no perfil, só "Oi". */
export function withFirstName(text: string, firstName: string): string {
  return firstName && firstName !== EMPTY_VALUE ? `${text}, ${firstName}` : text;
}
