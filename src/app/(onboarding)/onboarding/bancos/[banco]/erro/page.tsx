import { ConnectionError } from "@/features/onboarding/components/connection-error";
import { bankFromSlug } from "@/features/onboarding/components/malvo-screens";

/** Conexão que não deu certo; `?motivo=cpf` quando o banco está em outro CPF. */
export default async function ErroBancoPage({
  params,
  searchParams,
}: {
  params: Promise<{ banco: string }>;
  searchParams: Promise<{ motivo?: string }>;
}) {
  const [{ banco }, { motivo }] = await Promise.all([params, searchParams]);
  return (
    <ConnectionError
      bank={bankFromSlug(banco)}
      reason={motivo === "cpf" ? "cpf_mismatch" : "not_authorized"}
    />
  );
}
