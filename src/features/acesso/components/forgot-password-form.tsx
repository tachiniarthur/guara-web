"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field-error";
import { Field, FieldLabel, TextInput } from "@/components/ui/form";
import { WarningBlock } from "@/components/ui/warning-block";
import { isEmail, normalizeEmail } from "@/lib/email";
import { useSession } from "@/lib/session";
import { useAuthFlow } from "@/stores/auth-flow";

import { requestRecoveryCode } from "../auth";
import { authErrorCode, sendCodeErrorMessage } from "../auth-errors";

/**
 * "Esqueci minha senha": pede o e-mail e manda o código de 6 dígitos. Confirmá-lo abre a conta e
 * a tela seguinte pede a senha nova. No protótipo, só avança.
 */
export function ForgotPasswordForm() {
  const router = useRouter();
  const { live } = useSession();
  const startFlow = useAuthFlow((state) => state.start);
  const [email, setEmail] = useState(useAuthFlow((state) => state.email) ?? "");
  const [error, setError] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!live) return router.push("/entrar/codigo");
    const address = normalizeEmail(email);
    if (!isEmail(address)) return setError("Confira o e-mail: falta algo no endereço.");
    setError(null);
    setFailure(null);
    setIsSending(true);
    try {
      await requestRecoveryCode(address);
      startFlow({ email: address });
      router.push("/entrar/codigo");
    } catch (failed) {
      const code = authErrorCode(failed);
      if (code === "account_not_found") setError(`Não achamos uma conta com ${address}.`);
      else setFailure(sendCodeErrorMessage(code));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <form className="m-0 flex flex-col gap-3.5" onSubmit={submit} noValidate>
      {failure && <WarningBlock icon="alert-triangle">{failure}</WarningBlock>}
      <Field>
        <FieldLabel htmlFor="esq-email">E-mail</FieldLabel>
        <TextInput
          id="esq-email"
          type="email"
          autoComplete="email"
          placeholder="voce@exemplo.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setError(null);
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "esq-email-erro" : undefined}
          className={error ? "border-urucum" : undefined}
        />
        {error && <FieldError id="esq-email-erro">{error}</FieldError>}
      </Field>
      <Button type="submit" variant="primary" size="xl" block disabled={isSending}>
        <span>{isSending ? "Enviando…" : "Receber código"}</span>
      </Button>
      <p className="m-0 text-13 leading-[1.55] text-caption">
        Entrou com Google ou Apple? Use o botão de lá na tela de entrada: essas contas não precisam
        de senha.
      </p>
    </form>
  );
}
