"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { DetailList } from "@/components/ui/detail-list";
import { RadioCard } from "@/components/ui/form";
import { Note } from "@/components/ui/note";
import { Presence } from "@/components/ui/presence";
import { getErrorMessage } from "@/lib/api";

import type { PositionItem } from "../investments-screen";
import { useUpdateRisk } from "../positions-screen";

const RISK_OPTIONS: { risk: PositionItem["risk"]; label: string; description: string }[] = [
  {
    risk: "low",
    label: "Baixo",
    description: "Oscila pouco e tem garantia ou baixo risco de crédito",
  },
  { risk: "medium", label: "Médio", description: "Oscila de vez em quando" },
  { risk: "high", label: "Alto", description: "Oscila bastante" },
];

/**
 * "Ajustar risco" de uma posição (`?risco=<id>`): painel que sobe de baixo no celular e janela
 * centralizada a partir do tablet. Salvar grava o risco na API (vale só para a carteira da pessoa).
 */
export function RiskDialog({ positions }: { positions: PositionItem[] }) {
  const id = useSearchParams().get("risco");
  const position = positions.find((candidate) => candidate.id === id);
  return (
    <Presence show={position !== undefined}>
      {position && <RiskPanel key={position.id} position={position} />}
    </Presence>
  );
}

function RiskPanel({ position }: { position: PositionItem }) {
  const router = useRouter();
  const pathname = usePathname();
  const [selected, setSelected] = useState(position.risk);
  const update = useUpdateRisk(position.id);
  const close = () => router.replace(pathname, { scroll: false });
  const save = () => {
    if (selected === position.risk) return close();
    update.mutate(selected, { onSuccess: close });
  };

  return (
    <ConfirmDialog
      title={`Ajustar risco de ${position.name}`}
      heading={
        <>
          Ajustar risco<span className="hidden md:inline"> de {position.name}</span>
        </>
      }
      onClose={close}
      className="md:w-[30rem] lg:w-[32.5rem]"
    >
      <p className="m-0 text-14 leading-[1.55] text-mist">
        {position.name} · o risco ajuda a montar a alocação e os alertas. Mudar aqui vale só para a
        sua carteira.
      </p>
      <fieldset aria-label="Risco" className="m-0 flex flex-col gap-3.5 border-none p-0 md:gap-4">
        {RISK_OPTIONS.map(({ risk, label, description }) => (
          <RadioCard
            key={risk}
            name="risco"
            title={label}
            description={risk === position.risk ? `${description} · o de hoje` : description}
            checked={selected === risk}
            onChange={() => setSelected(risk)}
          />
        ))}
      </fieldset>
      <DetailList
        items={[
          { label: "Tipo", value: position.instrumentLabel },
          { label: "Risco de hoje", value: position.riskLabel },
          { label: "Origem", value: position.originLabel },
        ]}
      />
      {update.error && (
        <Note icon="alert-triangle" tone="warning">
          {getErrorMessage(update.error, "Não deu para salvar o risco. Tente de novo.")}
        </Note>
      )}
      <Button variant="primary" size="lg" block disabled={update.isPending} onClick={save}>
        <span>{update.isPending ? "Salvando…" : "Salvar risco"}</span>
      </Button>
    </ConfirmDialog>
  );
}
