import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

/** "Comparar os 3 perfis" (a página de Alocação com o alvo de cada um). */
export function CompareProfilesLink({ count, className }: { count: number; className?: string }) {
  return (
    <div className={cn("flex justify-end", className)}>
      <Link
        href="/investimentos/alocacao/perfis"
        className="flex min-h-6 items-center gap-1 text-14 font-bold whitespace-nowrap text-sand underline underline-offset-3"
      >
        {`Comparar os ${count} perfis`}
        <Icon name="chevron-right" size={16} />
      </Link>
    </div>
  );
}
