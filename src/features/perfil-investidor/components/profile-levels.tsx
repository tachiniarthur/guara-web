import { cn } from "@/lib/utils";

import type { ProfileKind } from "../investor-profile";

/** Os perfis em ordem, com o atual em destaque (só leitura). */
export function ProfileLevels({
  profiles,
  current,
}: {
  profiles: { kind: ProfileKind; label: string }[];
  current: ProfileKind;
}) {
  return (
    <div aria-label="Perfis de investidor" role="list" className="flex gap-1.5">
      {profiles.map((profile) => {
        const isCurrent = profile.kind === current;
        return (
          <span
            key={profile.kind}
            role="listitem"
            aria-current={isCurrent ? "true" : undefined}
            className="flex min-w-0 flex-1 flex-col items-center gap-1.5"
          >
            <span
              className={cn("h-2 w-full rounded-[4px]", isCurrent ? "bg-tucano" : "bg-shade")}
            />
            <span
              className={cn(
                "text-13",
                isCurrent ? "font-extrabold text-sand" : "font-medium text-caption",
              )}
            >
              {profile.label}
            </span>
          </span>
        );
      })}
    </div>
  );
}
