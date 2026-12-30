import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { ForestBackdrop } from "./button";

/** Cartão com a textura de mata (destaques: soma dos tetos, uma meta, um bem). */
export function MataCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={cn(
        "relative isolate flex min-w-0 flex-col gap-2.5 overflow-hidden rounded-card border border-line-strong bg-mata p-5",
        className,
      )}
    >
      <ForestBackdrop overlay="deep" />
      {children}
    </section>
  );
}
