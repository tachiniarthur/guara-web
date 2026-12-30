/** Junta o dia que continuou na página seguinte (os dados do dia já valem para o dia inteiro). */
export function mergeDays<Day extends { date: string; items: unknown[] }>(days: Day[]): Day[] {
  const merged: Day[] = [];
  for (const day of days) {
    const last = merged.at(-1);
    if (last?.date === day.date) {
      merged[merged.length - 1] = { ...last, items: [...last.items, ...day.items] };
    } else {
      merged.push(day);
    }
  }
  return merged;
}
