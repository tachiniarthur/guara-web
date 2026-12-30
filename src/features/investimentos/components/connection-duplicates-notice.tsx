"use client";

import Link from "next/link";

import { Note } from "@/components/ui/note";
import { useSession } from "@/lib/session";

import { useDuplicatesScreen } from "../positions-screen";

/** Depois de conectar o banco: aviso de investimento repetido, só se a API achar algum. */
export function ConnectionDuplicatesNotice() {
  const { live } = useSession();
  const { data } = useDuplicatesScreen({ enabled: live });
  if (!data?.note) return null;
  return (
    <Note tone="warning" icon="copy">
      {data.note} Você escolhe se exclui o manual ou mantém separado.{" "}
      <Link href="/investimentos/duplicidade" className="font-bold text-sand">
        Resolver agora
      </Link>
    </Note>
  );
}
