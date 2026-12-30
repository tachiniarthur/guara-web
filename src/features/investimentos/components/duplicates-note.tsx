import Link from "next/link";

import { Note } from "@/components/ui/note";

/** Aviso de cadastro manual igual a uma posição do Open Finance. */
export function DuplicatesNote({ text }: { text: string }) {
  return (
    <Note icon="copy" tone="warning">
      {text}{" "}
      <Link href="/investimentos/duplicidade" className="font-bold text-sand">
        Resolver agora
      </Link>
    </Note>
  );
}
