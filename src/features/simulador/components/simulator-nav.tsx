import Link from "next/link";

import { segmentItemClass, segmentTrackClass } from "@/components/ui/chip";
import { cn } from "@/lib/utils";

import { SIMULATORS, type SimulationKind } from "../simulators";

/** Troca o tipo de simulação: pílulas no celular; trilho segmentado a partir do tablet. */
export function SimulatorNav({ current }: { current: SimulationKind }) {
  return (
    <>
      <nav aria-label="Tipo de simulação" className="flex gap-2 overflow-hidden @tab:hidden">
        {SIMULATORS.map((simulator) => {
          const isCurrent = simulator.kind === current;
          return (
            <Link
              key={simulator.kind}
              href={simulator.href}
              aria-current={isCurrent ? "page" : "false"}
              className={cn(
                "flex h-[2.625rem] shrink-0 items-center rounded-full border px-3 text-14 whitespace-nowrap no-underline",
                isCurrent
                  ? "border-sand bg-sand font-bold text-canvas"
                  : "border-line bg-card font-medium text-mist",
              )}
            >
              {simulator.shortLabel}
            </Link>
          );
        })}
      </nav>
      <nav aria-label="Tipo de simulação" className={cn("hidden @tab:flex", segmentTrackClass)}>
        {SIMULATORS.map((simulator) => (
          <Link
            key={simulator.kind}
            href={simulator.href}
            aria-current={simulator.kind === current ? "page" : "false"}
            className={cn("flex-1", segmentItemClass(simulator.kind === current))}
          >
            {simulator.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
