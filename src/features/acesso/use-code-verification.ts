"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { PROTOTYPE_USER } from "@/hooks/use-current-user";
import { saveCpf, updateMe } from "@/lib/account-api";
import { toE164 } from "@/lib/phone";
import { useSession } from "@/lib/session";
import { useAuthFlow } from "@/stores/auth-flow";

import {
  requestRecoveryCode,
  resendSignUpCode,
  verifyRecoveryCode,
  verifySignUpCode,
} from "./auth";
import { authErrorCode, authErrorMessage, sendCodeErrorMessage } from "./auth-errors";

/** Para que serve o código: confirmar o e-mail do cadastro ou criar uma senha nova. */
export type CodePurpose = "sign_up" | "recover_password";
export type CodeStatus = "typing" | "invalid" | "expired";

export const CODE_LENGTH = 6;
const EMPTY_CODE: readonly string[] = Array.from({ length: CODE_LENGTH }, () => "");
/** Espera entre um código e outro. */
const RESEND_SECONDS = 45;

/** O código que o protótipo aceita. */
const PROTOTYPE_CODE = "482917";
/** Quanto do código já aparece digitado no protótipo. */
const PROTOTYPE_TYPED = 3;

const PURPOSES = {
  sign_up: {
    startPath: "/boas-vindas/criar",
    prototypeNextPath: "/onboarding/plano",
    send: resendSignUpCode,
  },
  recover_password: {
    startPath: "/entrar/esqueci",
    prototypeNextPath: "/entrar/nova-senha",
    send: requestRecoveryCode,
  },
} as const;

type CodeVerification = {
  /** Para onde o código foi mandado. */
  email: string | null;
  /** Onde se troca o e-mail. */
  startPath: string;
  digits: readonly string[];
  status: CodeStatus;
  failure: string | null;
  isChecking: boolean;
  isResending: boolean;
  secondsLeft: number;
  changeDigits: (digits: readonly string[]) => void;
  verify: () => Promise<void>;
  /** `true` se o código novo saiu. */
  resend: () => Promise<boolean>;
};

/** Confere o código de 6 dígitos no Supabase (no protótipo, contra um de exemplo) e pede outro. */
export function useCodeVerification(
  purpose: CodePurpose,
  prototypeStatus: CodeStatus | null,
): CodeVerification {
  const router = useRouter();
  const { live, refresh } = useSession();
  const flow = useAuthFlow();
  const [digits, setDigits] = useState(() =>
    live ? EMPTY_CODE : prototypeDigits(prototypeStatus ?? "typing"),
  );
  const [status, setStatus] = useState<CodeStatus>(prototypeStatus ?? "typing");
  const [failure, setFailure] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [secondsLeft, restartCountdown] = useCountdown(RESEND_SECONDS);
  const { startPath, prototypeNextPath, send } = PURPOSES[purpose];
  const email = live ? flow.email : PROTOTYPE_USER.email;

  // Sem código a caminho (link antigo, outra aba): volta para pedir um.
  useEffect(() => {
    if (email === null) router.replace(startPath);
  }, [email, startPath, router]);

  async function confirmSignUp(address: string, code: string) {
    // A sessão abre ao confirmar e o porteiro levaria ao onboarding na hora, antes de o CPF chegar
    // à conta (e a etapa do CPF apareceria). Ele espera até o `clear`.
    flow.setSignUpPending(true);
    try {
      await verifySignUpCode(address, code);
    } catch (error) {
      flow.setSignUpPending(false);
      throw error;
    }
    await saveSignUpDetails(flow);
    await refresh();
    flow.clear();
  }

  async function confirmRecovery(address: string, code: string) {
    // Antes de confirmar: o login que o código abre não pode mandar a pessoa para o app, a senha
    // nova vem primeiro.
    flow.setPasswordPending(true);
    try {
      await verifyRecoveryCode(address, code);
    } catch (error) {
      flow.setPasswordPending(false);
      throw error;
    }
    router.push("/entrar/nova-senha");
  }

  async function verify() {
    const code = digits.join("");
    if (!live) {
      if (code === PROTOTYPE_CODE) router.push(prototypeNextPath);
      else setStatus("invalid");
      return;
    }
    if (!email) return;
    setIsChecking(true);
    setFailure(null);
    try {
      await (purpose === "sign_up" ? confirmSignUp(email, code) : confirmRecovery(email, code));
    } catch (error) {
      const errorCode = authErrorCode(error);
      if (errorCode === "invalid_code") setStatus("invalid");
      else setFailure(authErrorMessage(errorCode));
    } finally {
      setIsChecking(false);
    }
  }

  async function resend() {
    setFailure(null);
    if (live && email) {
      setIsResending(true);
      try {
        await send(email);
      } catch (error) {
        setFailure(sendCodeErrorMessage(authErrorCode(error)));
        return false;
      } finally {
        setIsResending(false);
      }
    }
    setDigits(EMPTY_CODE);
    setStatus("typing");
    restartCountdown();
    return true;
  }

  function changeDigits(next: readonly string[]) {
    setDigits(next);
    if (status === "invalid") setStatus("typing");
  }

  return {
    email,
    startPath,
    digits,
    status,
    failure,
    isChecking,
    isResending,
    secondsLeft,
    changeDigits,
    verify,
    resend,
  };
}

/**
 * Leva à conta o que o cadastro pediu. Uma falha aqui não prende ninguém: o nome se edita depois, e
 * o onboarding pede o CPF e o celular de novo.
 */
async function saveSignUpDetails({
  name,
  phone,
  cpf,
}: {
  name: string | null;
  phone: string | null;
  cpf: string | null;
}) {
  const profile = {
    ...(name ? { displayName: name } : {}),
    ...(phone ? { phone: toE164(phone) } : {}),
  };
  if (name || phone) await updateMe(profile).catch(() => undefined);
  if (cpf) await saveCpf(cpf).catch(() => undefined);
}

/** Segundos que faltam, e como começar de novo. */
function useCountdown(seconds: number): [secondsLeft: number, restart: () => void] {
  const [secondsLeft, setSecondsLeft] = useState(seconds);
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setTimeout(() => setSecondsLeft((left) => left - 1), 1_000);
    return () => clearTimeout(timer);
  }, [secondsLeft]);
  return [secondsLeft, () => setSecondsLeft(seconds)];
}

function prototypeDigits(status: CodeStatus): readonly string[] {
  const typed = status === "typing" ? PROTOTYPE_TYPED : CODE_LENGTH;
  return EMPTY_CODE.map((empty, index) => (index < typed ? PROTOTYPE_CODE.charAt(index) : empty));
}
