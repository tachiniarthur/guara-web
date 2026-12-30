"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { ButtonLink } from "@/components/ui/button";
import { ConfirmDialog, DialogText } from "@/components/ui/confirm-dialog";
import { RadioCard } from "@/components/ui/form";
import { Note } from "@/components/ui/note";
import { Presence } from "@/components/ui/presence";

import type { ProfileBanks } from "../profile-screen";

/**
 * "Desconectar o Nubank?" (`?desconectar=<banco>`): manter ou apagar o histórico importado. Só no
 * protótipo: a API ainda não desconecta bancos.
 */
export function DisconnectDialog({ banks }: { banks: ProfileBanks }) {
  const requested = useSearchParams().get("desconectar");
  const connection = banks.connections.find(({ id }) => id === requested);
  return (
    <Presence show={connection !== undefined}>
      {connection && (
        <DisconnectConfirm
          bankName={connection.institutionName}
          planName={banks.planName}
          usageAfter={`${banks.used - 1} de ${banks.limit}`}
        />
      )}
    </Presence>
  );
}

function DisconnectConfirm({
  bankName,
  planName,
  usageAfter,
}: {
  bankName: string;
  planName: string | null;
  usageAfter: string;
}) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <ConfirmDialog
      title={`Desconectar o ${bankName}?`}
      onClose={() => router.replace(pathname, { scroll: false })}
      actions={
        <>
          <ButtonLink href={pathname} replace scroll={false} variant="ghost" className="text-15">
            <span>Cancelar</span>
          </ButtonLink>
          <ButtonLink href={pathname} replace scroll={false} variant="danger" className="text-15">
            <span>Desconectar</span>
          </ButtonLink>
        </>
      }
    >
      <DialogText>
        O Guará para de receber saldo, gastos e investimentos do {bankName}, e a autorização no Open
        Finance é revogada também no banco.
      </DialogText>
      <fieldset aria-label="Histórico" className="m-0 flex min-w-0 flex-col gap-2 border-none p-0">
        <RadioCard
          name="historico"
          title="Manter o histórico já importado"
          description={`Lançamentos e relatórios antigos do ${bankName} continuam no Guará`}
          defaultChecked
        />
        <RadioCard
          name="historico"
          title={`Apagar o histórico do ${bankName}`}
          description="Some dos gastos, relatórios e metas. Não dá para desfazer"
        />
      </fieldset>
      <Note icon="info-lg" tone="info">
        {`Libera 1 conexão do plano ${planName}: você fica com ${usageAfter}.`}
      </Note>
    </ConfirmDialog>
  );
}
