import { Icon } from "@/components/ui/icon";

/** Selo "Fora do padrão" (compra que o Guará quer confirmar). */
export function UnusualBadge() {
  return (
    <span className="inline-flex h-6 items-center gap-1 rounded-full bg-urucum-bg px-2 text-12 font-bold tracking-[.04em] whitespace-nowrap text-urucum">
      <Icon name="eye" size={14} strokeWidth={2} />
      Fora do padrão
    </span>
  );
}
