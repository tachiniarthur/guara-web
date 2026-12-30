/** Do que a pessoa editou, só o que ficou diferente do salvo. */
export function changedFields<T extends object>(edits: Partial<T>, saved: T): Partial<T> {
  const changes: Partial<T> = {};
  for (const key in edits) {
    if (edits[key] !== undefined && edits[key] !== saved[key]) changes[key] = edits[key];
  }
  return changes;
}
