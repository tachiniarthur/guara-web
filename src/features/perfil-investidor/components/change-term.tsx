"use client";

import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";

import type { ProfileOption } from "../investor-profile";

type ChangeTermProps = {
  suggested: ProfileOption;
  chosen: ProfileOption;
  /** O escolhido arrisca mais que o indicado. */
  isRiskier: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

/**
 * Termo para trocar o perfil do questionário por outro escolhido pela pessoa. A API guarda a
 * troca com data e hora. Fica no centro da coluna das etapas (no desktop, à direita da faixa
 * lateral), não da janela inteira; por isso não usa o `ConfirmDialog`.
 */
export function ChangeTerm({ suggested, chosen, isRiskier, onCancel, onConfirm }: ChangeTermProps) {
  const [hasAgreed, setHasAgreed] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const title = `Trocar para o perfil ${chosen.label}?`;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onCancel();
    document.addEventListener("keydown", onKey);
    panel.current?.querySelector<HTMLElement>("input, button")?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        aria-label="Fechar"
        tabIndex={-1}
        onClick={onCancel}
        data-motion="backdrop"
        className="absolute inset-0 border-none bg-[rgba(5,9,7,0.72)]"
      />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 lg:left-[35rem]">
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          data-motion="dialog"
          className="pointer-events-auto flex max-h-full w-full max-w-[35rem] flex-col gap-4 overflow-y-auto rounded-card border border-line-strong bg-card p-6"
        >
          <h2 className="m-0 font-display text-22 leading-tight font-extrabold">{title}</h2>
          <div className="flex flex-col gap-3.5 text-14 leading-[1.55] text-mist">
            <span className="text-12 font-bold tracking-[.06em] text-caption uppercase">
              Termo de alteração do perfil de investidor
            </span>
            <p className="m-0">
              O questionário indicou o perfil{" "}
              <strong className="text-sand">{suggested.label}</strong>. Ao confirmar, você declara
              que escolheu o perfil <strong className="text-sand">{chosen.label}</strong> por conta
              própria.
            </p>
            <ul className="m-0 flex flex-col gap-2 pl-5">
              <li>
                A Alocação passa a comparar a sua carteira com o alvo {chosen.label}:{" "}
                <strong className="text-sand">{chosen.riskShare.formatted}</strong> em renda
                variável e alternativos (no {suggested.label}, {suggested.riskShare.formatted}).
              </li>
              <li>
                {isRiskier
                  ? "Mais risco: a carteira pode oscilar mais e ter perdas maiores no curto prazo."
                  : "Menos risco: a carteira oscila menos, mas tende a render menos no longo prazo."}
              </li>
              <li>
                A troca fica registrada com data e hora. Você pode voltar ao perfil do questionário
                quando quiser, em Meu perfil.
              </li>
            </ul>
            <label className="flex cursor-pointer items-start gap-3 rounded-tile bg-shade px-3.5 py-3 text-sand">
              <input
                type="checkbox"
                checked={hasAgreed}
                onChange={(event) => setHasAgreed(event.target.checked)}
                className="m-0 mt-0.5 size-5 shrink-0 accent-tucano"
              />
              <span>Li e concordo com a troca para o perfil {chosen.label}.</span>
            </label>
            <p className="m-0 text-12 text-caption">
              Simulações e sugestões são educativas e não são recomendação de investimento.
            </p>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onCancel}>
              <span>Cancelar</span>
            </Button>
            <Button variant="primary" disabled={!hasAgreed} onClick={onConfirm}>
              <span>Confirmar troca</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
