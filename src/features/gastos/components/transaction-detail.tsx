"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { filterChipClass } from "@/components/ui/chip";
import { GuaraTip } from "@/components/ui/guara-tip";
import { Icon } from "@/components/ui/icon";
import { Panel, PanelHeader } from "@/components/ui/panel";
import { cn } from "@/lib/utils";

import type { useAnswerAnomaly } from "../transactions-screen";
import { useUpdateTransactionCategory, type TransactionDetail } from "../transactions-screen";
import { UnusualTag } from "./transaction-days";

type HeroProps = { transaction: TransactionDetail };

/** Ícone, valor e etiqueta do lançamento, no topo (celular e tablet). */
export function TransactionHero({ transaction }: HeroProps) {
  return (
    <div className="flex flex-col items-center gap-2 pt-1.5 pb-1 text-center">
      <TransactionIcon transaction={transaction} className="size-13" />
      <span className="text-15 text-mist @tab:hidden">{transaction.description}</span>
      <TransactionAmount transaction={transaction} className="text-34" />
      {transaction.isUnusual && <UnusualTag />}
    </div>
  );
}

/** O mesmo topo dentro do card do desktop, maior e com o resumo. */
export function WideTransactionHero({ transaction }: HeroProps) {
  return (
    <div className="flex flex-col items-center gap-2.5 py-3 text-center">
      <TransactionIcon transaction={transaction} className="size-14" />
      <TransactionAmount transaction={transaction} className="text-38" />
      {transaction.isUnusual && <UnusualTag />}
      <span className="text-14 text-mist">{transaction.summary}</span>
    </div>
  );
}

function TransactionIcon({ transaction, className }: HeroProps & { className: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center rounded-xl",
        transaction.isUnusual ? "bg-urucum-bg text-urucum" : "bg-shade text-mist",
        className,
      )}
    >
      <Icon name={transaction.direction === "credit" ? "arrow-down-left" : "tag"} />
    </span>
  );
}

function TransactionAmount({ transaction, className }: HeroProps & { className: string }) {
  return (
    <span
      className={cn(
        "font-display leading-[1.1] font-extrabold tracking-[-0.01em] tabular-nums",
        transaction.direction === "credit" ? "text-folha" : "text-sand",
        className,
      )}
    >
      {transaction.amount.formatted}
    </span>
  );
}

type AnomalyAnswer = ReturnType<typeof useAnswerAnomaly>;

/**
 * Pergunta do Guará quando a compra está fora do padrão. A resposta (`answer`) fica com a tela:
 * depois de respondida, a compra sai da lista de pendentes e a orientação continua aqui.
 */
export function UnusualCheck({
  anomalyId,
  answer,
}: {
  anomalyId: string | null;
  answer: AnomalyAnswer;
}) {
  if (answer.isSuccess) {
    return (
      <GuaraTip named>
        {answer.variables.recognized
          ? "Anotado. Obrigado por confirmar."
          : "Fale com o seu banco para contestar a compra e, se precisar, bloqueie o cartão pelo app dele."}
      </GuaraTip>
    );
  }
  if (!anomalyId) return null;
  return (
    <GuaraTip
      named
      action={
        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            disabled={answer.isPending}
            onClick={() => answer.mutate({ id: anomalyId, recognized: true })}
          >
            <Icon name="check" size={18} />
            <span>Fui eu</span>
          </Button>
          <Button
            variant="danger-outline"
            size="sm"
            disabled={answer.isPending}
            onClick={() => answer.mutate({ id: anomalyId, recognized: false })}
          >
            <span>Não reconheço</span>
          </Button>
        </div>
      }
    >
      {answer.isError ? answer.error.message : "Esta compra está fora do seu padrão. Foi você?"}
    </GuaraTip>
  );
}

export function NoBudgetNote({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2.5 rounded-[0.875rem] bg-shade px-3.5 py-3 text-13 leading-normal text-sand">
      <span className="mt-px text-mist">
        <Icon name="info-lg" size={16} />
      </span>
      <span>{text}</span>
    </div>
  );
}

/** Categoria do lançamento: troca na API e, marcado, vale também para a mesma loja daqui em diante. */
export function CategoryPicker({
  transaction,
  isDesktop = false,
  id,
}: {
  transaction: TransactionDetail;
  isDesktop?: boolean;
  id: string;
}) {
  const update = useUpdateTransactionCategory(transaction.id);
  const [appliesToFuture, setAppliesToFuture] = useState(true);
  // A escolha aparece na hora e volta sozinha para a salva se a troca falhar.
  const isChanging = update.isPending || update.isSuccess;
  const categoryId = isChanging ? update.variables.categoryId : transaction.categoryId;
  const chooseCategory = (nextId: string) => {
    if (nextId === categoryId || update.isPending) return;
    update.mutate({ categoryId: nextId, applyToFuture: appliesToFuture });
  };
  return (
    <Panel className={cn("gap-3", isDesktop ? "p-5.5" : "p-4.5")}>
      <PanelHeader
        title="Categoria"
        subtitle={`${isDesktop ? "Clique" : "Toque"} para mudar`}
        titleClassName={cn("tracking-normal", isDesktop ? "text-19" : "text-17")}
      />
      <div className="flex grow flex-col gap-3">
        <div role="group" aria-label="Categorias" className="flex flex-wrap gap-2">
          {transaction.categoryOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={option.id === categoryId}
              disabled={update.isPending}
              onClick={() => chooseCategory(option.id)}
              className={filterChipClass(option.id === categoryId)}
            >
              {option.name}
            </button>
          ))}
        </div>
        <div className="flex min-h-13 items-center gap-3">
          <input
            id={id}
            type="checkbox"
            checked={appliesToFuture}
            onChange={(event) => setAppliesToFuture(event.target.checked)}
            className="m-0 size-5.5 shrink-0 accent-sand"
          />
          <label htmlFor={id} className="grow leading-[1.35] font-bold">
            Usar a mesma categoria para esta loja nas próximas vezes
          </label>
        </div>
        {update.isError && (
          <p role="alert" className="m-0 text-13 text-urucum">
            {update.error.message}
          </p>
        )}
        {update.isSuccess && (
          <p role="status" className="m-0 text-13 text-mist">
            Categoria trocada.
          </p>
        )}
        {isDesktop && transaction.noBudgetNote && <NoBudgetNote text={transaction.noBudgetNote} />}
      </div>
    </Panel>
  );
}
