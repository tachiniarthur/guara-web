import { Suspense } from "react";

import { NoticesFromAddress, NoticesScreen } from "@/features/onboarding/components/notices-screen";

export default function AvisosPage() {
  return (
    <Suspense fallback={<NoticesScreen />}>
      <NoticesFromAddress />
    </Suspense>
  );
}
