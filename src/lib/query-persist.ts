import { dehydrate, hydrate, type DehydratedState, type QueryClient } from "@tanstack/react-query";

import type { ApiPath } from "@/lib/api";
import { formatDate } from "@/lib/format";

/**
 * Cópia do cache das consultas no navegador: ao abrir o site de novo, as telas aparecem na hora
 * com o que a pessoa viu da última vez e se atualizam por trás (a API de teste leva segundos por
 * resposta e dorme quando fica parada).
 *
 * - Só desta conta: a cópia guarda o id do usuário e é ignorada se outra pessoa entrar.
 * - Some ao sair da conta ou quando a sessão acaba (`clearPersistedQueries`) e vale por um dia.
 * - Só a abertura das abas (`PERSISTED_PATHS`): o resto (perfil com telefone e CPF, lista de
 *   lançamentos, detalhes, conversas) fica só na memória, porque o navegador guarda isso em claro.
 */

const STORAGE_KEY = "guara:consultas:v1";
const MAX_AGE = 24 * 60 * 60_000;
const SAVE_DELAY = 1_000;

/** Os endereços que podem ir para a cópia. Entra aqui só o que a primeira tela de uma aba usa. */
const PERSISTED_PATHS: ReadonlySet<unknown> = new Set<ApiPath>([
  "/v1/me/plan",
  "/v1/screens/shell",
  "/v1/screens/home",
  "/v1/screens/spending",
  "/v1/screens/investments",
  "/v1/screens/goals",
  "/v1/screens/subscriptions",
  "/v1/screens/alerts",
  "/v1/screens/report?period=month",
]);

type Saved = { userId: string; savedAt: number; state: DehydratedState };

/**
 * De quem são os dados no cache em memória. A cópia só é gravada em nome dessa pessoa: se outra
 * conta entrar sem sair da primeira (outra aba, sessão trocada), nada é gravado em nome dela.
 */
let owner: string | null = null;

export const cacheOwner = () => owner;
export const setCacheOwner = (userId: string | null) => {
  owner = userId;
};

/** Id de quem está logado, lido da sessão que o Supabase guarda (sem esperar a rede). */
export function storedUserId(): string | null {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !/^sb-.+-auth-token$/.test(key)) continue;
      const session = JSON.parse(localStorage.getItem(key) ?? "null") as {
        user?: { id?: unknown };
      } | null;
      if (typeof session?.user?.id === "string") return session.user.id;
    }
  } catch {
    // Sem acesso ao armazenamento (aba privada, bloqueio): segue sem a cópia.
  }
  return null;
}

/**
 * As respostas por tela trazem textos do dia em que foram montadas ("Bom dia", "Hoje", "Ontem"):
 * de um dia para o outro, melhor carregar do que mostrar errado.
 */
function isStillAccurate({ queryKey, state }: DehydratedState["queries"][number]): boolean {
  if (!String(queryKey[1]).startsWith("/v1/screens/")) return true;
  const dayOf = (instant: number) => formatDate(instant, "yyyy-MM-dd");
  return dayOf(state.dataUpdatedAt) === dayOf(Date.now());
}

/** Devolve ao cache o que foi salvo para esta conta. `true` se havia algo. */
export function restorePersistedQueries(client: QueryClient): boolean {
  try {
    const userId = storedUserId();
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as Saved | null;
    if (!saved || !userId || saved.userId !== userId || Date.now() - saved.savedAt > MAX_AGE) {
      if (saved) removeStoredCopy();
      return false;
    }
    const queries = saved.state.queries.filter(isStillAccurate);
    hydrate(client, { ...saved.state, queries });
    owner = saved.userId;
    // A cópia aparece na hora, mas pode estar velha (salvou e fechou antes de gravar): toda tela
    // que usar uma consulta restaurada busca de novo por trás.
    void client.invalidateQueries({ refetchType: "none" });
    return queries.length > 0;
  } catch {
    return false;
  }
}

/** Salva o cache (um segundo depois da última mudança) enquanto houver alguém logado. */
export function persistQueries(client: QueryClient): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const save = () => {
    try {
      const userId = storedUserId();
      if (!userId) return;
      owner ??= userId;
      if (userId !== owner) {
        // A sessão do navegador é de outra conta: o cache em memória não é dela. Apaga a memória e
        // a cópia, e só então o cache passa a ser da conta nova (nada da anterior é gravado).
        client.clear();
        removeStoredCopy();
        owner = userId;
        return;
      }
      const state = dehydrate(client, {
        shouldDehydrateQuery: (query) =>
          query.state.status === "success" &&
          query.queryKey[0] === "api" &&
          PERSISTED_PATHS.has(query.queryKey[1]) &&
          query.state.data !== undefined,
      });
      const saved: Saved = { userId, savedAt: Date.now(), state };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch {
      // Cheio ou bloqueado: o site funciona igual, só sem a cópia.
    }
  };
  const unsubscribe = client.getQueryCache().subscribe((event) => {
    if (event.type !== "updated" && event.type !== "removed") return;
    clearTimeout(timer);
    timer = setTimeout(save, SAVE_DELAY);
  });
  return () => {
    clearTimeout(timer);
    unsubscribe();
  };
}

function removeStoredCopy() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nada a apagar.
  }
}

/**
 * Outras chaves do navegador que são da conta e não podem passar para a próxima pessoa que entrar:
 * o layout das telas (`features/layout`, inclusive uma mudança ainda não enviada), as sugestões de
 * gasto fixo adiadas (`features/projecao`, com nomes de estabelecimentos) e as stores da conta
 * (`app/reset-account-stores.ts` zera também a memória delas). Chave nova da conta entra aqui.
 */
const ACCOUNT_KEY_PREFIXES = [
  "guara:layout:",
  "guara:sugestoes-vistas",
  "guara-saved-simulations",
  "guara-profile-answers",
  "guara-onboarding-banks",
];

function removeAccountKeys(storage: Storage) {
  const keys = Array.from({ length: storage.length }, (_, i) => storage.key(i)).filter(
    (key): key is string =>
      key !== null && ACCOUNT_KEY_PREFIXES.some((prefix) => key.startsWith(prefix)),
  );
  for (const key of keys) storage.removeItem(key);
}

/**
 * Apaga a cópia, os dados da conta guardados no navegador e esquece o dono (ao sair da conta ou
 * quando outra conta entra, junto com `queryClient.clear()`).
 */
export function clearPersistedQueries() {
  owner = null;
  removeStoredCopy();
  try {
    removeAccountKeys(localStorage);
    removeAccountKeys(sessionStorage);
  } catch {
    // Sem acesso ao armazenamento: nada a apagar.
  }
}
