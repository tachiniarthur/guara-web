"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useState } from "react";

import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Spinner } from "@/components/ui/spinner";
import type { BankBrand } from "@/lib/banks";
import { cn } from "@/lib/utils";
import { useOnboardingBanks } from "@/stores/onboarding-banks";

import { usePlanBanks } from "../use-plan-banks";

/** Tempo de cada passo da busca simulada (a conexão de verdade vem com o Open Finance). */
const STEP_DURATION = 1_100;
/** Tempo para ler "Itaú conectado" antes de seguir. */
const DONE_DURATION = 900;

type StepStatus = "done" | "current" | "waiting";
type Step = { title: string; doneText: string };

const stepsOf = (bankName: string): Step[] => [
  { title: `Autorização no ${bankName}`, doneText: "Confirmada" },
  { title: "Buscando contas e cartões", doneText: "Contas e cartões encontrados" },
  { title: "Buscando investimentos", doneText: "Investimentos encontrados" },
  { title: "Organizando lançamentos em categorias", doneText: "Lançamentos organizados" },
];

/**
 * "Conectando o banco": os passos andam sozinhos e, no fim, o banco entra na lista. Se já chegou
 * ao limite do plano, segue para o perfil de investidor; senão volta para os bancos.
 */
export function ConnectingSteps({ bank }: { bank: BankBrand }) {
  const router = useRouter();
  const connect = useOnboardingBanks((state) => state.connect);
  const connected = useOnboardingBanks((state) => state.connected);
  const plan = usePlanBanks();
  // A autorização já veio do app do banco: a busca começa no segundo passo.
  const [currentStep, setCurrentStep] = useState(1);
  const steps = stepsOf(bank.name);
  const isDone = currentStep >= steps.length;

  const finish = useEffectEvent(() => {
    const total = new Set([...connected, bank.id]).size;
    const isFull = plan !== null && total >= plan.limit;
    connect(bank.id);
    return setTimeout(
      () => router.replace(isFull ? "/onboarding/perfil/1" : "/onboarding/bancos"),
      DONE_DURATION,
    );
  });

  useEffect(() => {
    const timer = isDone
      ? finish()
      : setTimeout(() => setCurrentStep((step) => step + 1), STEP_DURATION);
    return () => clearTimeout(timer);
  }, [currentStep, isDone]);

  const statusOf = (index: number): StepStatus => {
    if (index < currentStep) return "done";
    return index === currentStep ? "current" : "waiting";
  };

  return (
    <>
      <div className="flex flex-col items-center gap-3.5 pt-3 pb-1 text-center">
        {isDone ? (
          <span className="flex size-18 animate-pop items-center justify-center rounded-full bg-folha-bg text-folha">
            <Icon name="check" size={34} strokeWidth={2.4} />
          </span>
        ) : (
          <Spinner size={72} />
        )}
        <h1 className="m-0 font-display text-24 font-extrabold">
          {isDone ? `${bank.name} conectado` : `Conectando o ${bank.name}…`}
        </h1>
        <p className="m-0 text-15 leading-[1.55] text-mist">
          {isDone
            ? "Tudo certo. Já vamos seguir."
            : `Você autorizou no app do ${bank.name}. Agora estamos buscando seus dados.`}
        </p>
      </div>
      <ol aria-live="polite" className="m-0 list-none p-0">
        {steps.map((step, index) => (
          <ConnectingStep key={step.title} step={step} status={statusOf(index)} />
        ))}
      </ol>
    </>
  );
}

function ConnectingStep({ step, status }: { step: Step; status: StepStatus }) {
  const statusText: Record<StepStatus, string> = {
    done: step.doneText,
    current: "Buscando…",
    waiting: "Aguardando",
  };
  return (
    <li className="flex items-center gap-3 border-b border-line py-2.5">
      {status === "done" ? (
        <span className="flex size-7 shrink-0 animate-pop items-center justify-center rounded-full bg-folha-bg text-folha">
          <Icon name="check" size={16} strokeWidth={2.4} />
        </span>
      ) : (
        <span
          className={cn(
            "size-7 shrink-0 rounded-full transition-colors duration-300",
            status === "current"
              ? "border-3 border-tucano motion-safe:animate-pulse"
              : "border-2 border-line-strong",
          )}
        />
      )}
      <span className="flex grow flex-col leading-[1.4]">
        <span
          className={cn(
            "font-medium text-sand transition-colors duration-300",
            status === "current" && "font-bold",
            status === "waiting" && "text-caption",
          )}
        >
          {step.title}
        </span>
        <span className="text-13 text-caption">{statusText[status]}</span>
      </span>
    </li>
  );
}

/** Saída da tela de conexão: voltar para a lista de bancos (a busca continua). */
export function BackToBanks({ block }: { block?: boolean }) {
  return (
    <ButtonLink href="/onboarding/bancos" variant="secondary" size="xl" block={block}>
      <span>Voltar para os bancos</span>
    </ButtonLink>
  );
}
