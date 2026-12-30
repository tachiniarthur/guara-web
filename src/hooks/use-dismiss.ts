import { useEffect, useEffectEvent, type RefObject } from "react";

type DismissReason = "escape" | "outside";

/** Fecha um menu ou painel aberto com Esc ou com um toque fora de todas as partes dele. */
export function useDismiss({
  isOpen,
  refs,
  onDismiss,
}: {
  isOpen: boolean;
  /** As partes do menu: o botão que abre e o painel, quando ficam separados na página. */
  refs: RefObject<HTMLElement | null>[];
  onDismiss: (reason: DismissReason) => void;
}): void {
  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") onDismiss("escape");
  });
  const onPointerDown = useEffectEvent((event: PointerEvent) => {
    const target = event.target;
    const isInside =
      target instanceof Node && refs.some((ref) => ref.current?.contains(target) ?? false);
    if (!isInside) onDismiss("outside");
  });

  useEffect(() => {
    if (!isOpen) return;
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen]);
}
