import { cn } from "@/lib/utils";

import type { ProfileKind, ProfileOption } from "../investor-profile";

type ProfilePickerProps = {
  profiles: ProfileOption[];
  current: ProfileKind;
  /** O perfil aberto na comparação. */
  viewing: ProfileKind | null;
  suggested: ProfileKind;
  onPick: (kind: ProfileKind) => void;
};

/** Escala dos perfis, clicável: o do questionário vem marcado e tem a etiqueta "indicado". */
export function ProfilePicker({
  profiles,
  current,
  viewing,
  suggested,
  onPick,
}: ProfilePickerProps) {
  return (
    <div role="radiogroup" aria-label="Perfil de investidor" className="flex gap-1.5">
      {profiles.map((profile) => {
        const isCurrent = profile.kind === current;
        return (
          <button
            key={profile.kind}
            type="button"
            role="radio"
            aria-checked={isCurrent}
            onClick={() => onPick(profile.kind)}
            className="group flex min-w-0 flex-1 cursor-pointer flex-col items-center gap-1.5 border-none bg-transparent p-0 text-sand"
          >
            <span
              className={cn(
                "h-2 w-full rounded-[4px] bg-shade transition-colors group-hover:bg-line-strong",
                profile.kind === viewing && "bg-sand/70 group-hover:bg-sand/70",
                isCurrent && "bg-tucano group-hover:bg-tucano",
              )}
            />
            <span
              className={cn(
                "flex items-center gap-1.5 text-13",
                isCurrent
                  ? "font-extrabold text-sand"
                  : "font-medium text-caption group-hover:text-sand",
              )}
            >
              {profile.label}
              {profile.kind === suggested && (
                <span className="rounded-full bg-shade px-1.5 py-px text-11 font-bold text-mist">
                  indicado
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
