import { useEffect, useState } from "react";

/** O valor depois de `delay` ms sem mudar (ex.: buscar só quando a pessoa para de digitar). */
export function useDebouncedValue<T>(value: T, delay = 300): T {
  const [settled, setSettled] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return settled;
}
