import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { deleteAccount } from "@/lib/account-api";
import { useSession } from "@/lib/session";

/** Apaga a conta e os dados na API e só então encerra a sessão (que limpa este navegador). */
export function useDeleteAccount() {
  const router = useRouter();
  const { live, signOut } = useSession();
  return useMutation({
    mutationFn: async () => {
      if (live) await deleteAccount();
    },
    onSuccess: async () => {
      await signOut();
      router.replace("/boas-vindas");
    },
  });
}
