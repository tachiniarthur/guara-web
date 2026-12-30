/** Do que a pessoa editou, só o que ficou diferente do salvo. */
export function changedFields<T extends object>(edits: Partial<T>, saved: T): Partial<T> {
  const changes: Partial<T> = {};
  for (const key in edits) {
    if (edits[key] !== undefined && edits[key] !== saved[key]) changes[key] = edits[key];
  }
  return changes;
}

/**
 * O que continua por salvar depois de gravar `sent`: o que a pessoa mudou enquanto a gravação
 * corria não pode sumir da tela.
 */
export function editsAfterSaving<T extends object>(
  current: Partial<T>,
  sent: Partial<T>,
): Partial<T> {
  const remaining: Partial<T> = {};
  for (const key in current) {
    if (current[key] !== sent[key]) remaining[key] = current[key];
  }
  return remaining;
}
