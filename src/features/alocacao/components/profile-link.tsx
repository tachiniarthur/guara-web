import Link from "next/link";

import { Icon } from "@/components/ui/icon";

import type { AllocationView } from "../allocation-screen";

/** Atalho para o questionário de perfil, com o perfil atual. */
export function ProfileLink({
  profile,
  isLong = false,
  className,
}: {
  profile: AllocationView["profile"];
  /** "Perfil **Moderado** · alterar" em vez de só "Moderado". */
  isLong?: boolean;
  className?: string;
}) {
  return (
    <Link href="/perfil/investidor" className={className}>
      <Icon name="shield" size={isLong ? 18 : 16} />
      {profile ? <ProfileName label={profile.label} isLong={isLong} /> : "Definir perfil"}
    </Link>
  );
}

function ProfileName({ label, isLong }: { label: string; isLong: boolean }) {
  if (!isLong) return label;
  return (
    <>
      Perfil <strong>{label}</strong>
      <span className="hidden text-caption @desk:inline">· alterar</span>
    </>
  );
}
