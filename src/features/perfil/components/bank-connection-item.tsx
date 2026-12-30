import { BankMark } from "@/components/ui/bank-mark";
import { Button, ButtonLink } from "@/components/ui/button";
import { Icon, type IconName } from "@/components/ui/icon";
import { TextParts } from "@/components/ui/text-parts";
import { cn } from "@/lib/utils";

import type { BankConnection } from "../profile-screen";

type HealthStyle = {
  icon: IconName;
  text: string;
  dot: string;
  background: string;
  border: string;
};

const HEALTH_STYLES: Record<BankConnection["health"], HealthStyle> = {
  working: {
    icon: "check-alt",
    text: "text-folha",
    dot: "bg-folha",
    background: "bg-folha-bg",
    border: "border-line",
  },
  updating: {
    icon: "refresh",
    text: "text-arara",
    dot: "bg-arara",
    background: "bg-arara-bg",
    border: "border-line",
  },
  attention: {
    icon: "alert-triangle",
    text: "text-tucano",
    dot: "bg-tucano",
    background: "bg-tucano-bg",
    border: "border-[#5C4A1A]",
  },
  failed: {
    icon: "alert-triangle",
    text: "text-urucum",
    dot: "bg-urucum",
    background: "bg-urucum-bg",
    border: "border-urucum-line",
  },
};

/** Uma conexão do Open Finance: situação, o que o Guará vê e até quando vale a autorização. */
export function BankConnectionItem({
  connection,
  hasActions,
}: {
  connection: BankConnection;
  /** Renovar, atualizar e desconectar ainda são só do protótipo. */
  hasActions: boolean;
}) {
  const style = HEALTH_STYLES[connection.health];
  return (
    <li
      className={cn("flex flex-col gap-3.5 rounded-[1.125rem] border bg-field p-4", style.border)}
    >
      <div className="flex items-center gap-3">
        <BankMark bank={connection.institutionName} size={46} />
        <span className="flex min-w-0 grow flex-col leading-[1.3]">
          <strong className="text-16">{connection.institutionName}</strong>
          <span className={cn("inline-flex items-center gap-1.5 text-13 font-bold", style.text)}>
            <span aria-hidden="true" className={cn("size-2 rounded-full", style.dot)} />
            {connection.healthLabel}
          </span>
        </span>
      </div>
      <div
        className={cn(
          "flex items-start gap-2.5 rounded-[0.875rem] px-3.5 py-3 text-13 leading-normal text-sand",
          style.background,
        )}
      >
        <span className={cn("mt-px", style.text)}>
          <Icon name={style.icon} size={16} />
        </span>
        <span>
          <TextParts parts={connection.message} />
        </span>
      </div>
      {/* Na linha larga, o que o Guará vê e as datas ficam lado a lado. */}
      <div className="flex flex-col gap-3.5 @tab:flex-row @tab:items-start @tab:gap-12">
        {connection.scope.length > 0 && <ConnectionScope scope={connection.scope} />}
        <dl className="m-0 grid grid-cols-2 gap-x-3 gap-y-2.5 text-13 @tab:gap-x-8">
          <div className="flex flex-col gap-0.5">
            <dt className="text-caption">Última atualização</dt>
            <dd className="m-0 font-semibold">{connection.lastSyncedLabel}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-caption">
              Autorização <span className="hidden @tab:inline">válida </span>até
            </dt>
            <dd
              className={cn(
                "m-0 font-semibold",
                connection.health === "attention" ? "text-tucano" : "text-sand",
              )}
            >
              {connection.consentExpiresLabel}
            </dd>
          </div>
        </dl>
      </div>
      {hasActions && <ConnectionActions connection={connection} />}
    </li>
  );
}

function ConnectionScope({ scope }: { scope: string[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-12 text-caption">O que o Guará vê</span>
      <div className="flex flex-wrap gap-1.5">
        {scope.map((item) => (
          <span
            key={item}
            className="inline-flex h-6 items-center rounded-full bg-shade px-2.5 text-12 font-bold whitespace-nowrap text-mist"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

const ACTION_CLASS = "h-10 gap-1.5 px-3.5 text-13";

function ConnectionActions({ connection }: { connection: BankConnection }) {
  return (
    <div className="flex flex-wrap gap-2">
      {connection.health === "attention" ? (
        <ButtonLink
          href={`/perfil/bancos/${connection.id}/renovar`}
          variant="primary"
          size="sm"
          className={ACTION_CLASS}
        >
          <Icon name="link-alt" size={16} />
          <span>Renovar autorização</span>
        </ButtonLink>
      ) : (
        <Button variant="outline" size="sm" className={ACTION_CLASS}>
          <Icon name="refresh" size={16} />
          <span>Atualizar agora</span>
        </Button>
      )}
      <Button variant="outline" size="sm" className={ACTION_CLASS}>
        <Icon name="eye" size={16} />
        <span>Ver o que é compartilhado</span>
      </Button>
      <ButtonLink
        href={`/perfil?desconectar=${connection.id}`}
        scroll={false}
        variant="ghost"
        size="sm"
        className={cn(ACTION_CLASS, "text-urucum hover:bg-urucum-bg")}
      >
        <span>Desconectar</span>
      </ButtonLink>
    </div>
  );
}
