"use client";

import { useState } from "react";

import { StatusToast } from "@/components/states/status-toast";
import { Button, ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useSession } from "@/lib/session";
import { getErrorMessage, isPlanLimitError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useSavedSimulations } from "@/stores/saved-simulations";

import { useBrowserSimulations, useSaveSimulation, type SaveRequest } from "../saved-simulations";
import type { RetirementSimulation } from "../simulator-screen";
import type { SimulationKind } from "../simulators";

const KIND_LABELS: Record<SimulationKind, string> = {
  retirement: "Aposentadoria",
  goal: "Objetivo",
  spending_cut: "Corte de gasto",
};

/** O aviso em cartaz; `key` faz um aviso novo reabrir depois de fechado. */
type Notice = { key: number; error: Error | null };

/**
 * "Salvar" do Simulador. Com `request` e login, vai para a conta; sem, fica neste navegador (a
 * aposentadoria, porque a conta pede a idade, e o protótipo). Com os mesmos números já salvos,
 * vira "Salva".
 */
export function SaveSimulationButton({
  kind,
  save,
  request,
  isOutdated,
}: {
  kind: SimulationKind;
  save: RetirementSimulation["save"];
  request: SaveRequest | null;
  /** Os números na tela não são os dos controles: recalculando ou o cálculo falhou. */
  isOutdated: boolean;
}) {
  const { live } = useSession();
  const browserSimulations = useBrowserSimulations();
  const addToBrowser = useSavedSimulations((state) => state.add);
  const saveToAccount = useSaveSimulation();
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [notice, setNotice] = useState<Notice | null>(null);

  // O tipo, o nome e o valor formam o id: salvar de novo a mesma simulação não duplica.
  const id = `${kind}:${save.name}:${save.value}`;
  const accountRequest = live ? request : null;
  const isSaved = accountRequest
    ? savedIds.includes(id)
    : browserSimulations.some((simulation) => simulation.id === id);
  const showNotice = (error: Error | null) =>
    setNotice((current) => ({ key: (current?.key ?? 0) + 1, error }));

  function handleSave() {
    if (accountRequest) {
      saveToAccount.mutate(accountRequest, {
        onSuccess: () => {
          setSavedIds((ids) => [...ids, id]);
          showNotice(null);
        },
        onError: showNotice,
      });
      return;
    }
    addToBrowser({
      id,
      kind,
      kindLabel: KIND_LABELS[kind],
      ...pickSaveTexts(save),
      savedLabel: `Salva em ${formatDate(new Date(), "dd/MM/yyyy")}`,
    });
    showNotice(null);
  }

  return (
    <>
      <Button
        variant="secondary"
        disabled={isOutdated || isSaved || saveToAccount.isPending}
        onClick={handleSave}
      >
        {isSaved && <Icon name="check" size={18} />}
        <span>{isSaved ? "Salva" : saveToAccount.isPending ? "Salvando…" : "Salvar"}</span>
      </Button>
      {notice?.error && <SaveErrorToast key={notice.key} error={notice.error} />}
      {notice && !notice.error && (
        <SavedToast key={notice.key} name={save.name} isOnlyInBrowser={live && !accountRequest} />
      )}
    </>
  );
}

function pickSaveTexts({ name, value, summary }: RetirementSimulation["save"]) {
  return { name, value, summary };
}

function SavedToast({ name, isOnlyInBrowser }: { name: string; isOnlyInBrowser: boolean }) {
  return (
    <StatusToast
      tone="neutral"
      icon="check"
      title="Simulação salva"
      position="bottom"
      action={
        <ButtonLink href="/simulador/salvas" variant="secondary" size="sm" className="text-14">
          <span>Ver salvas</span>
        </ButtonLink>
      }
    >
      {isOnlyInBrowser
        ? `“${name}” está em Simulações salvas, só neste navegador.`
        : `“${name}” está em Simulações salvas.`}
    </StatusToast>
  );
}

function SaveErrorToast({ error }: { error: Error }) {
  return (
    <StatusToast
      tone="neutral"
      icon="alert-triangle"
      title="Não deu para salvar"
      position="bottom"
      action={
        isPlanLimitError(error) && (
          <ButtonLink href="/perfil/planos" variant="secondary" size="sm" className="text-14">
            <span>Ver planos</span>
          </ButtonLink>
        )
      }
    >
      {getErrorMessage(error, "Tente de novo em instantes.")}
    </StatusToast>
  );
}
