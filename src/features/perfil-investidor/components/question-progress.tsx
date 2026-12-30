import { cn } from "@/lib/utils";

/** Progresso do questionário: "Pergunta 1 de 6" e um segmento por pergunta. */
export function QuestionProgress({
  label,
  done,
  total,
  className,
}: {
  label: string;
  done: number;
  total: number;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-2.5", className)}>
      <span className="text-13 text-mist">{label}</span>
      <div aria-hidden="true" className="flex gap-1.5">
        {Array.from({ length: total }, (_, index) => (
          <span
            key={index}
            className={cn("h-1 flex-1 rounded-[2px]", index < done ? "bg-sand" : "bg-line")}
          />
        ))}
      </div>
    </div>
  );
}
