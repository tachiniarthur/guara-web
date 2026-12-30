"use client";

import Link from "next/link";

import { useSession } from "@/features/acesso/session";
import { useDuplicatesScreen } from "@/features/investimentos/positions-screen";

import { StatusNote } from "./malvo-screens";

/** Depois de conectar o banco: aviso de investimento repetido, só se a API achar algum. */
export function DuplicatesNotice() {
  const { live } = useSession();
  const { data } = useDuplicatesScreen({ enabled: live });
  if (!data?.note) return null;
  return (
    <StatusNote tone="tucano" icon="copy">
      {data.note} Você escolhe se exclui o manual ou mantém separado.{" "}
      <Link href="/investimentos/duplicidade" className="font-bold text-sand">
        Resolver agora
      </Link>
    </StatusNote>
  );
}
