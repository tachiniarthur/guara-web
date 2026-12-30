import Link from "next/link";

import { BankMark } from "@/components/ui/bank-mark";
import { Icon } from "@/components/ui/icon";
import type { BankBrand } from "@/lib/banks";
import { cn } from "@/lib/utils";

export type BankTileStatus = "available" | "connected" | "locked";

const TILE_CLASS =
  "flex min-h-15 items-center gap-3 rounded-full px-3.5 text-left text-sand no-underline transition-[background-color,border-color,transform] duration-200 lg:min-h-14";

const STATUS_CLASS: Record<BankTileStatus, string> = {
  available: "border border-line-strong bg-field hover:-translate-y-0.5 hover:bg-shade",
  connected: "border-2 border-folha bg-folha-bg pr-2",
  locked: "border border-line bg-field opacity-50",
};

/** Um banco da lista: disponível leva à autorização; conectado pode sair; travado, só mostra. */
export function BankTile({
  bank,
  status,
  onDisconnect,
}: {
  bank: BankBrand;
  status: BankTileStatus;
  onDisconnect: () => void;
}) {
  const className = cn(
    TILE_CLASS,
    STATUS_CLASS[status],
    // No celular o Santander aparece depois do C6, como no protótipo.
    bank.id === "santander" && "order-1 md:order-none",
  );
  const content = (
    <>
      <BankMark bank={bank.id} size={36} />
      <span className="flex min-w-0 grow flex-col leading-[1.3]">
        <span className="truncate text-15 font-bold">{bank.name}</span>
        {status === "connected" ? (
          <span className="flex items-center gap-1 text-12 font-bold text-folha">
            <Icon name="check" size={14} strokeWidth={2.4} />
            Conectado
          </span>
        ) : (
          <span className="text-12 text-caption">
            {status === "locked" ? "Limite do plano" : "Conectar"}
          </span>
        )}
      </span>
    </>
  );

  if (status === "available") {
    return (
      <Link href={`/onboarding/bancos/${bank.id}`} className={className}>
        {content}
      </Link>
    );
  }
  return (
    <div className={className}>
      {content}
      {status === "connected" && (
        <button
          type="button"
          onClick={onDisconnect}
          aria-label={`Desconectar ${bank.name}`}
          title={`Desconectar ${bank.name}`}
          className="flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full border border-line-strong bg-card px-3 text-12 font-bold text-sand hover:border-urucum-line hover:text-urucum"
        >
          <Icon name="x" size={14} />
          <span className="sm:inline hidden">Desconectar</span>
        </button>
      )}
    </div>
  );
}
