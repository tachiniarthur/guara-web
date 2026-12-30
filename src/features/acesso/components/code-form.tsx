"use client";

import Link from "next/link";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { WarningBlock } from "@/components/ui/warning-block";
import { usePrototypeState } from "@/hooks/use-prototype-state";

import { useCodeVerification, type CodePurpose, type CodeStatus } from "../use-code-verification";
import { CodeInputs, type CodeInputsHandle } from "./code-inputs";

const PROTOTYPE_STATES: Record<string, CodeStatus> = { erro: "invalid", vencido: "expired" };

const SUBMIT_LABELS: Record<CodePurpose, string> = {
  sign_up: "Criar conta",
  recover_password: "Continuar",
};

/** "0:45": minutos e segundos do reenvio. */
const formatCountdown = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/**
 * Código de 6 dígitos (criar conta ou "Esqueci minha senha"). Confirmado, o porteiro da entrada
 * leva ao onboarding e, na recuperação, a próxima tela pede a senha nova.
 */
export function CodeForm({ purpose }: { purpose: CodePurpose }) {
  const inputs = useRef<CodeInputsHandle>(null);
  const code = useCodeVerification(purpose, usePrototypeState(PROTOTYPE_STATES));

  function submit() {
    const firstEmpty = code.digits.indexOf("");
    if (firstEmpty >= 0) inputs.current?.focus(firstEmpty);
    else void code.verify();
  }

  async function resend() {
    if (await code.resend()) inputs.current?.focus(0);
  }

  return (
    <>
      <div className="flex items-center gap-2.5 rounded-tile bg-shade px-3.5 py-3">
        <Icon name="mail" size={18} className="text-mist" />
        <span className="min-w-0 grow text-14 text-mist">
          Enviado para <strong className="text-sand">{code.email}</strong>
        </span>
        <Link
          href={code.startPath}
          className="inline-flex min-h-6 items-center text-14 font-bold whitespace-nowrap text-sand underline"
        >
          Trocar e-mail
        </Link>
      </div>
      <CodeInputs
        ref={inputs}
        digits={code.digits}
        status={code.status}
        onChange={code.changeDigits}
      />
      {code.failure && <WarningBlock icon="alert-triangle">{code.failure}</WarningBlock>}
      {code.status === "invalid" && (
        <p role="alert" className="m-0 flex gap-2 text-14 leading-normal text-urucum">
          <Icon name="alert-triangle" size={18} />
          <span>Código incorreto ou vencido. Confira os números ou peça outro.</span>
        </p>
      )}
      {code.status === "expired" ? (
        <>
          <WarningBlock icon="clock">
            <strong>Este código venceu.</strong> Os códigos valem por 10 minutos. Peça um novo; o
            anterior deixa de funcionar.
          </WarningBlock>
          <Button
            variant="primary"
            size="xl"
            block
            className="text-16"
            disabled={code.isResending}
            onClick={() => void resend()}
          >
            <Icon name="retry" size={18} />
            <span>Enviar novo código</span>
          </Button>
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2.5 text-14 text-mist">
            <span>
              {code.secondsLeft > 0 ? (
                <>
                  Reenviar código em{" "}
                  <strong className="text-sand">{formatCountdown(code.secondsLeft)}</strong>
                </>
              ) : (
                "Não chegou? Peça outro código."
              )}
            </span>
            <button
              type="button"
              disabled={code.secondsLeft > 0 || code.isResending}
              onClick={() => void resend()}
              className="h-10 rounded-full border border-line bg-transparent px-3.5 text-14 font-bold text-sand disabled:text-caption"
            >
              Reenviar
            </button>
          </div>
          {code.status === "invalid" ? (
            <button
              type="button"
              disabled
              className="h-13 w-full rounded-full border border-line bg-shade text-16 font-bold text-caption"
            >
              {SUBMIT_LABELS[purpose]}
            </button>
          ) : (
            <Button
              variant="primary"
              size="xl"
              block
              className="text-16"
              disabled={code.isChecking}
              onClick={submit}
            >
              <span>{code.isChecking ? "Conferindo…" : SUBMIT_LABELS[purpose]}</span>
            </Button>
          )}
        </>
      )}
      <p className="m-0 text-13 leading-[1.55] text-caption">
        O Guará só lê seus dados e nunca pede a senha do seu banco.
      </p>
    </>
  );
}
