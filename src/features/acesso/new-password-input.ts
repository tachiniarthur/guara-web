import { passwordProblem } from "@/lib/password";

export type NewPasswordFields = { password: string; confirmation: string };
export type NewPasswordErrors = Partial<Record<keyof NewPasswordFields, string>>;

/** O que falta na senha nova e na confirmação, em pt-BR; vazio quando as duas valem. */
export function newPasswordErrors({
  password,
  confirmation,
}: NewPasswordFields): NewPasswordErrors {
  const errors: NewPasswordErrors = {};
  const problem = passwordProblem(password);
  if (problem) errors.password = problem;
  if (password !== confirmation) errors.confirmation = "As senhas não são iguais.";
  return errors;
}
