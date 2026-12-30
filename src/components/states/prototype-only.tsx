"use client";

import { notFound } from "next/navigation";
import type { ReactNode } from "react";

import { useSession } from "@/lib/session";

/**
 * Tela do design que ainda não tem API: abre com os dados de exemplo no protótipo e não existe para
 * uma conta de verdade (mostrar bancos ou e-mails inventados enganaria a pessoa).
 */
export function PrototypeOnly({ children }: { children: ReactNode }) {
  const { live } = useSession();
  if (live) notFound();
  return children;
}
