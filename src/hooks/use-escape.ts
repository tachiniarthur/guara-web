import { useEffect, useEffectEvent } from "react";

/** Chama `onEscape` quando a pessoa aperta Esc, enquanto `isActive`. */
export function useEscape(onEscape: () => void, isActive = true): void {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") onEscape();
  });
  useEffect(() => {
    if (!isActive) return;
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isActive]);
}
