/** E-mail plausível antes de pedir à API (o servidor tem a palavra final). */
export const isEmail = (value: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

/** Do jeito que a conta guarda: sem espaços em volta e em minúsculas. */
export const normalizeEmail = (value: string): string => value.trim().toLowerCase();
