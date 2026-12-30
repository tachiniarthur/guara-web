"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { normalizeEmail } from "@/lib/email";
import { useSession } from "@/lib/session";
import { useAuthFlow } from "@/stores/auth-flow";

import { checkEmail, signUpWithPassword, type EmailStatus } from "./auth";
import { authErrorCode, authErrorMessage } from "./auth-errors";
import { signInHintFor } from "./sign-in-hint";
import {
  EMPTY_SIGN_UP,
  identityErrors,
  signUpErrors,
  type SignUpErrors,
  type SignUpFields,
} from "./sign-up-input";

type SignUp = {
  step: "identity" | "details";
  fields: SignUpFields;
  errors: SignUpErrors;
  failure: string | null;
  isSending: boolean;
  changeField: (field: keyof SignUpFields, value: string) => void;
  goBack: () => void;
  /** Avança para a segunda etapa ou, nela, cria a conta. */
  submit: (event: FormEvent) => Promise<void>;
};

/** O que se sabe de um e-mail que o próprio Supabase diz já ter conta. */
const REGISTERED: EmailStatus = {
  exists: true,
  providers: ["email"],
  hasPassword: true,
  cpfRegistered: false,
};

const hasErrors = (errors: SignUpErrors) => Object.keys(errors).length > 0;

/**
 * Criar conta com e-mail, em duas etapas. Primeiro o e-mail e o CPF: se um deles já tem conta, vai
 * para o "Entrar" com ele preenchido. Depois o nome, o celular e a senha: o Supabase cria a conta
 * e manda o código de 6 dígitos (tela seguinte). No protótipo, só avança.
 */
export function useSignUp(): SignUp {
  const router = useRouter();
  const { live } = useSession();
  const startFlow = useAuthFlow((state) => state.start);
  const setSignInHint = useAuthFlow((state) => state.setSignInHint);
  const [step, setStep] = useState<SignUp["step"]>("identity");
  const [fields, setFields] = useState(EMPTY_SIGN_UP);
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);

  function changeField(field: keyof SignUpFields, value: string) {
    setFields((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  /** A conta só com Google ou Apple abre na escolha do "Entrar", onde estão os botões deles. */
  function goToSignIn(status: EmailStatus, email: string) {
    const hint = signInHintFor(status, email, fields.cpf);
    if (hint.isSocial) startFlow({ email });
    setSignInHint(hint);
    router.push(hint.isSocial ? "/entrar" : "/entrar/email");
  }

  /** `true` se o e-mail ou o CPF já tinha conta e a pessoa foi para o "Entrar". */
  async function wentToSignIn(email: string): Promise<boolean> {
    const status = await checkEmail(email, fields.cpf);
    if (!status?.exists && !status?.cpfRegistered) return false;
    goToSignIn(status, email);
    return true;
  }

  async function confirmIdentity(email: string) {
    if (live && (await wentToSignIn(email))) return;
    setFields((current) => ({ ...current, email }));
    setStep("details");
  }

  async function createAccount(email: string) {
    if (!live) return router.push("/boas-vindas/codigo");
    // Confere de novo, caso o e-mail ou o CPF tenha mudado na segunda etapa.
    if (await wentToSignIn(email)) return;
    const name = fields.name.trim();
    await signUpWithPassword({ email, password: fields.password, name });
    startFlow({ email, name, cpf: fields.cpf, phone: fields.phone });
    router.push("/boas-vindas/codigo");
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const isIdentity = step === "identity";
    const found = isIdentity ? identityErrors(fields) : signUpErrors(fields);
    setErrors(found);
    if (hasErrors(found)) return;
    const email = normalizeEmail(fields.email);
    setIsSending(true);
    setFailure(null);
    try {
      await (isIdentity ? confirmIdentity(email) : createAccount(email));
    } catch (error) {
      const code = authErrorCode(error);
      if (code === "already_registered") goToSignIn(REGISTERED, email);
      else if (code === "weak_password") setErrors({ password: authErrorMessage(code) });
      else setFailure(authErrorMessage(code));
    } finally {
      setIsSending(false);
    }
  }

  function goBack() {
    setErrors({});
    setStep("identity");
  }

  return { step, fields, errors, failure, isSending, changeField, goBack, submit };
}
