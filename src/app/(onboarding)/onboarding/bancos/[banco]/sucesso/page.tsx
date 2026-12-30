import { banks } from "@/features/onboarding/data";
import { ConnectionSuccess } from "@/features/onboarding/components/connection-success";
import { bankFromSlug } from "@/features/onboarding/components/malvo-screens";
import { ConnectionDuplicatesNotice } from "@/features/investimentos/components/connection-duplicates-notice";

export function generateStaticParams() {
  return banks.map((bank) => ({ banco: bank.id }));
}

export default async function SucessoBancoPage({ params }: { params: Promise<{ banco: string }> }) {
  const { banco } = await params;
  return (
    <ConnectionSuccess bank={bankFromSlug(banco)}>
      <ConnectionDuplicatesNotice />
    </ConnectionSuccess>
  );
}
