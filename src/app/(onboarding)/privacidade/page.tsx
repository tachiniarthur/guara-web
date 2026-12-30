import { LegalPage } from "@/features/acesso/components/legal-page";
import { privacyPolicy } from "@/features/acesso/legal-docs";

export default function PrivacidadePage() {
  return <LegalPage doc={privacyPolicy} />;
}
