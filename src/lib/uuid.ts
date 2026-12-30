const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** O id da URL só vira chamada à API se for um uuid (nada de caminho montado com texto solto). */
export const isUuid = (value: string) => UUID.test(value);
