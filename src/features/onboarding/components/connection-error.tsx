"use client";

import { ButtonLink } from "@/components/ui/button";
import { Icon, type IconName } from "@/components/ui/icon";
import { Note } from "@/components/ui/note";
import { Panel, PanelHeader } from "@/components/ui/panel";
import type { BankBrand } from "@/lib/banks";
import { useSession } from "@/lib/session";

import { MalvoShell, ResultIcon, SupportLink } from "./malvo-screens";

/** `cpf_mismatch`: o banco está em outro CPF e a API já desfez a autorização. */
export type ConnectionErrorReason = "cpf_mismatch" | "not_authorized";

type Explanation = {
  title: string;
  text: string;
  tipsTitle: string;
  tips: { icon: IconName; title: string; text: string }[];
};

const EXPLANATIONS: Record<ConnectionErrorReason, (bankName: string) => Explanation> = {
  cpf_mismatch: (bankName) => ({
    title: `O ${bankName} está em outro CPF`,
    text: "Esse banco não está no CPF da sua conta. Desfizemos a autorização e nada foi guardado.",
    tipsTitle: "O que fazer",
    tips: [
      {
        icon: "user",
        title: "Conecte um banco em que você é o titular",
        text: "Todos os bancos precisam estar no mesmo CPF da sua conta.",
      },
      {
        icon: "building",
        title: "Conta de empresa não vale",
        text: "Use uma conta de pessoa física no seu nome, não uma conta com CNPJ.",
      },
    ],
  }),
  not_authorized: (bankName) => ({
    title: `Não deu para conectar o ${bankName}`,
    text: "A autorização foi cancelada no app do banco. Nenhum dado foi compartilhado e nada mudou na sua conta.",
    tipsTitle: "O que pode ter acontecido",
    tips: [
      {
        icon: "x",
        title: `Você tocou em “Cancelar” no app do ${bankName}`,
        text: "Nada foi compartilhado. É só tentar de novo quando quiser.",
      },
      {
        icon: "wifi-off",
        title: `O ${bankName} não respondeu a tempo`,
        text: "Acontece quando o banco está instável. Tente em alguns minutos.",
      },
    ],
  }),
};

/** A conexão não deu certo: o motivo, o que fazer e como tentar de novo. */
export function ConnectionError({
  bank,
  reason,
}: {
  bank: BankBrand;
  reason: ConnectionErrorReason;
}) {
  const { live } = useSession();
  const explanation = EXPLANATIONS[reason](bank.name);
  // Em outro CPF não adianta insistir no mesmo banco.
  const canRetry = reason !== "cpf_mismatch";
  const retryHref = `/onboarding/bancos/${bank.id}`;

  return (
    <MalvoShell
      className="min-h-[49.5rem] justify-center gap-4 md:min-h-0 md:gap-6.5 lg:gap-6"
      mobileActions={
        canRetry ? (
          <>
            <ButtonLink href="/onboarding/bancos" variant="secondary" size="xl">
              <span>Outro banco</span>
            </ButtonLink>
            <ButtonLink href={retryHref} variant="primary" size="xl" className="grow">
              <Icon name="retry" size={18} />
              <span>Tentar de novo</span>
            </ButtonLink>
          </>
        ) : (
          <ButtonLink href="/onboarding/bancos" variant="primary" size="xl" className="grow">
            <span>Escolher outro banco</span>
          </ButtonLink>
        )
      }
    >
      <div className="flex flex-col items-center gap-3 pt-2 text-center">
        <ResultIcon tone="urucum" icon="alert-triangle" />
        <h1 className="m-0 font-display text-26 font-extrabold">{explanation.title}</h1>
        <p className="m-0 text-15 leading-[1.55] text-mist">{explanation.text}</p>
      </div>
      <Panel className="p-4.5">
        <PanelHeader title={explanation.tipsTitle} titleClassName="text-17 tracking-normal" />
        <ul className="m-0 flex list-none flex-col p-0">
          {explanation.tips.map((tip) => (
            <li
              key={tip.title}
              className="flex items-center gap-3 border-b border-line py-3 last:border-b-0"
            >
              <span
                aria-hidden="true"
                className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-shade text-mist"
              >
                <Icon name={tip.icon} />
              </span>
              <span className="flex min-w-0 grow flex-col leading-[1.35]">
                <span className="font-medium">{tip.title}</span>
                <span className="text-12 text-caption">{tip.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </Panel>
      {!live && (
        <Note tone="info" icon="info-lg">
          Código para o suporte: GUA-401 · 23/09/2026 14:32
        </Note>
      )}
      <SupportLink />
      <div className="hidden items-center gap-2.5 md:flex">
        <ButtonLink
          href="/onboarding/bancos"
          variant={canRetry ? "secondary" : "primary"}
          size="xl"
        >
          <span>Escolher outro banco</span>
        </ButtonLink>
        <div className="grow" />
        {canRetry && (
          <ButtonLink href={retryHref} variant="primary" size="xl">
            <span>Tentar de novo</span>
          </ButtonLink>
        )}
      </div>
    </MalvoShell>
  );
}
