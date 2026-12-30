import { cpfProblem } from "@/lib/cpf";
import { isEmail, normalizeEmail } from "@/lib/email";
import { phoneProblem } from "@/lib/phone";

import { newPasswordErrors, type NewPasswordFields } from "./new-password-input";

export type SignUpFields = NewPasswordFields & {
  email: string;
  /** Só dígitos. */
  cpf: string;
  name: string;
  /** 11 dígitos com DDD. */
  phone: string;
};
export type SignUpErrors = Partial<Record<keyof SignUpFields, string>>;

/** Maior nome que a API aceita. */
export const NAME_MAX_LENGTH = 80;

export const EMPTY_SIGN_UP: SignUpFields = {
  email: "",
  cpf: "",
  name: "",
  phone: "",
  password: "",
  confirmation: "",
};

/** Primeira etapa: o e-mail e o CPF. */
export function identityErrors({ email, cpf }: SignUpFields): SignUpErrors {
  const errors: SignUpErrors = {};
  if (!isEmail(normalizeEmail(email))) errors.email = "Confira o e-mail: falta algo no endereço.";
  const problem = cpfProblem(cpf);
  if (problem) errors.cpf = problem;
  return errors;
}

/** Segunda etapa: tudo, porque o e-mail e o CPF ainda podem mudar nela. */
export function signUpErrors(fields: SignUpFields): SignUpErrors {
  const errors: SignUpErrors = { ...identityErrors(fields), ...newPasswordErrors(fields) };
  if (!fields.name.trim()) errors.name = "Conte como quer ser chamado.";
  const problem = phoneProblem(fields.phone);
  if (problem) errors.phone = problem;
  return errors;
}
