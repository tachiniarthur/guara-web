"use client";

import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import { Note } from "@/components/ui/note";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";

import type { ProfileBanks } from "../profile-screen";
import { BankConnectionItem } from "./bank-connection-item";

/** Status, permissões e validade de cada conexão do Open Finance, e quantas o plano deixa ter. */
export function BanksSection({ banks }: { banks: ProfileBanks }) {
  const { live } = useSession();
  return (
    <div className="flex flex-col gap-4">
      <ConnectionsUsage banks={banks} />
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {banks.connections.map((connection) => (
          <BankConnectionItem key={connection.id} connection={connection} hasActions={!live} />
        ))}
        <li>
          <ConnectBankLink
            label={banks.used > 0 ? "Conectar mais um banco" : "Conectar um banco"}
            detail={banks.remainingLabel}
          />
        </li>
      </ul>
      <Note icon="shield" iconClassName="text-folha">
        Conexão pelo Open Finance: o Guará só lê seus dados, nunca movimenta dinheiro. Você pode
        desconectar {live ? "no app do banco" : "aqui ou no app do banco"} quando quiser.
      </Note>
    </div>
  );
}

function ConnectionsUsage({ banks }: { banks: ProfileBanks }) {
  const { used, limit, planName, usageLabel } = banks;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex justify-between gap-3 text-13">
        <span className="text-mist">
          <strong className="text-sand">{usageLabel}</strong> conexões usadas
          {planName && ` no plano ${planName}`}
        </span>
        <Link
          href="/perfil/planos"
          className="inline-flex min-h-6 items-center font-bold whitespace-nowrap text-sand underline underline-offset-3"
        >
          Ver planos
        </Link>
      </div>
      {limit !== null && (
        <div role="img" aria-label={`${usageLabel} conexões usadas`} className="flex h-2 gap-1">
          {Array.from({ length: Math.max(limit, used) }, (_, index) => (
            <span
              key={index}
              className={cn("flex-1 rounded-[0.25rem]", index < used ? "bg-folha" : "bg-line")}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ConnectBankLink({ label, detail }: { label: string; detail: string | null }) {
  return (
    <Link
      href="/onboarding/bancos"
      className="flex items-center gap-3.5 rounded-[1.125rem] border-[1.5px] border-dashed border-line-strong p-4 text-sand no-underline hover:bg-shade"
    >
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-shade text-tucano"
      >
        <Icon name="plus" />
      </span>
      <span className="flex grow flex-col leading-[1.35]">
        <strong className="text-15">{label}</strong>
        {detail && <span className="text-13 text-caption">{detail}</span>}
      </span>
      <Icon name="chevron-right" size={18} className="text-caption" />
    </Link>
  );
}
