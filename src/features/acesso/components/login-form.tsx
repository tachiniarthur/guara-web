"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel, TextInput } from "@/components/ui/form";
import { PasswordField } from "@/components/ui/password-field";
import { WarningBlock } from "@/components/ui/warning-block";
import { PROTOTYPE_USER } from "@/hooks/use-current-user";
import { usePrototypeState } from "@/hooks/use-prototype-state";
import { formatCpfOrEmail } from "@/lib/cpf";
import { normalizeEmail } from "@/lib/email";
import { useSession } from "@/lib/session";
import { cn } from "@/lib/utils";
import { useAuthFlow } from "@/stores/auth-flow";

import { signInWithPassword } from "../auth";
import { authErrorCode, authErrorMessage, type AuthErrorCode } from "../auth-errors";
import { useSignInHint } from "../sign-in-hint";
import { CreateAccountLink } from "./create-account-link";

/** Campos do "Entrar" no design: borda de 1,5 px e 16 px de recuo (os do cadastro têm 1 px e 14 px). */
const LOGIN_FIELD = "border-[1.5px]";
/** Menor e-mail ou CPF que a API aceita conferir. */
const IDENTIFIER_MIN_LENGTH = 3;

/** `missing`: falta preencher um dos campos. */
type LoginFailure = "missing" | AuthErrorCode;

const PROTOTYPE_STATES: Record<string, LoginFailure> = {
  credenciais: "invalid_credentials",
  "sem-internet": "offline",
};
/** O e-mail errado do exemplo "credenciais". */
const PROTOTYPE_WRONG_EMAIL = "artur@exemplo.com";

/** O erro que aparece junto dos campos (os outros vão num aviso acima deles). */
function fieldErrorOf(failure: LoginFailure | null): string | null {
  if (failure === "missing") return "Informe seu e-mail ou CPF e a senha.";
  return failure === "invalid_credentials" ? authErrorMessage(failure) : null;
}

/**
 * Entrada com e-mail ou CPF e senha. Com login de verdade, entra pela API; no protótipo, só aceita
 * o e-mail de exemplo. O erro de credencial é sempre o mesmo (não diz se a conta existe).
 */
export function LoginForm() {
  const router = useRouter();
  const { live, refresh } = useSession();
  const hint = useSignInHint();
  const startFlow = useAuthFlow((state) => state.start);
  const setPasswordPending = useAuthFlow((state) => state.setPasswordPending);
  const savedEmail = useAuthFlow((state) => state.email);
  const prototypeFailure = usePrototypeState(PROTOTYPE_STATES);
  const prototypeEmail =
    prototypeFailure === "invalid_credentials" ? PROTOTYPE_WRONG_EMAIL : PROTOTYPE_USER.email;
  const [identifier, setIdentifier] = useState(
    hint?.identifier ?? (live ? (savedEmail ?? "") : prototypeEmail),
  );
  const [password, setPassword] = useState("");
  const [failure, setFailure] = useState<LoginFailure | null>(prototypeFailure);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const fieldError = fieldErrorOf(failure);
  const clearFieldError = () => {
    if (fieldError) setFailure(null);
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (identifier.trim().length < IDENTIFIER_MIN_LENGTH || password.length === 0) {
      return setFailure("missing");
    }
    setFailure(null);
    if (!live) {
      if (normalizeEmail(identifier) !== PROTOTYPE_USER.email) {
        return setFailure("invalid_credentials");
      }
      return router.push("/");
    }
    setIsSigningIn(true);
    // Um "Esqueci minha senha" abandonado nesta aba não pode segurar a entrada com a senha.
    setPasswordPending(false);
    try {
      await signInWithPassword(identifier, password);
      await refresh();
    } catch (error) {
      setFailure(authErrorCode(error));
    } finally {
      setIsSigningIn(false);
    }
  }

  function goToForgotPassword() {
    // Um e-mail digitado aqui vai junto para a tela de recuperação.
    if (identifier.includes("@")) startFlow({ email: normalizeEmail(identifier) });
    router.push("/entrar/esqueci");
  }

  return (
    <>
      {failure === "offline" && (
        <WarningBlock icon="wifi-off">
          <strong>Sem internet.</strong> Conecte-se ao Wi-Fi ou aos dados móveis para entrar. O que
          você digitou continua preenchido.
        </WarningBlock>
      )}
      {failure && failure !== "missing" && failure !== "offline" && !fieldError && (
        <WarningBlock icon="alert-triangle">{authErrorMessage(failure)}</WarningBlock>
      )}
      {hint && <WarningBlock icon="user">{hint.notice}</WarningBlock>}
      <form id="entrar" onSubmit={submit} className="contents" noValidate>
        <Field>
          <FieldLabel htmlFor="ent-identificador">E-mail ou CPF</FieldLabel>
          <TextInput
            id="ent-identificador"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            placeholder="voce@exemplo.com ou 000.000.000-00"
            value={identifier}
            onChange={(event) => {
              // Só números: máscara do CPF (000.000.000-00). Com letra ou "@", é e-mail.
              setIdentifier(formatCpfOrEmail(event.target.value));
              clearFieldError();
            }}
            aria-invalid={fieldError ? true : undefined}
            className={cn(LOGIN_FIELD, "px-4", fieldError && "border-urucum")}
          />
        </Field>
        <PasswordField
          id="ent-senha"
          label="Senha"
          className={cn(LOGIN_FIELD, "pl-4")}
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearFieldError();
          }}
          error={fieldError}
        />
        <Button
          type="submit"
          variant="primary"
          size="xl"
          block
          className="text-16"
          disabled={isSigningIn}
        >
          <span>{isSigningIn ? "Entrando…" : "Entrar"}</span>
        </Button>
        <p className="m-0 text-center text-14">
          <button
            type="button"
            onClick={goToForgotPassword}
            className="inline-flex min-h-6 cursor-pointer items-center border-none bg-transparent p-0 font-bold text-sand underline"
          >
            Esqueci minha senha
          </button>
        </p>
      </form>
      <CreateAccountLink />
    </>
  );
}
