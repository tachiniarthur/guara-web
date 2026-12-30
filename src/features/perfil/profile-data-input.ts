import type { UpdateMeDto } from "@/lib/api-contract/types.gen";
import { fromE164, phoneProblem, toE164 } from "@/lib/phone";

import type { ProfileAccount } from "./profile-screen";

/** O nome cabe na API até este tamanho. */
export const NAME_MAX_LENGTH = 80;
const PHONE_LENGTH = 11;

/** Nome e celular (11 dígitos com DDD) como a pessoa digita. */
export type ProfileDataFields = { name: string; phone: string };

export function toProfileDataFields(account: ProfileAccount): ProfileDataFields {
  return { name: account.displayName ?? "", phone: fromE164(account.phone) };
}

/** Só o que mudou, no formato da API; vazio = nada para salvar. */
export function toAccountChanges(fields: ProfileDataFields, saved: ProfileDataFields): UpdateMeDto {
  const name = fields.name.trim();
  return {
    ...(name !== saved.name && { displayName: name }),
    ...(fields.phone !== saved.phone && { phone: toE164(fields.phone) }),
  };
}

export type ProfileDataErrors = { name: string | null; phone: string | null };

/** O celular só é cobrado se a pessoa mexeu nele: conta antiga pode não ter nenhum. */
export function validateProfileData(
  fields: ProfileDataFields,
  saved: ProfileDataFields,
): ProfileDataErrors {
  return {
    name: fields.name.trim() ? null : "Informe como quer ser chamado.",
    phone: fields.phone === saved.phone ? null : phoneProblem(fields.phone),
  };
}

/** Enquanto a pessoa ainda digita o número, faltar dígito não é erro para mostrar em vermelho. */
export const isPhoneComplete = (phone: string): boolean => phone.length === PHONE_LENGTH;
