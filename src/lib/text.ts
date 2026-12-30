/** A primeira letra em maiúscula: "novembro" → "Novembro". */
export const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);
