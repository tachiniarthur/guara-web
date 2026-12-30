/** Travessão (U+2014) exibido quando não há valor. */
export const EMPTY_VALUE = "—";

/** Valor da API (bruto + texto) ainda sem resposta. */
export const NO_AMOUNT = { cents: null, formatted: EMPTY_VALUE };

export function isNil(value: unknown): value is null | undefined {
  return value === null || value === undefined;
}
