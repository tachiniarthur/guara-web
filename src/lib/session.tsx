"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { fetchMyPlan, MY_PLAN_KEY, type MyPlan } from "./account-api";
import { ApiError, wakeApi } from "./api";
import { isLive } from "./env";
import { cacheOwner, clearPersistedQueries, setCacheOwner, storedUserId } from "./query-persist";
import { endAllSessions, endLocalSession, getSupabase } from "./supabase";

/**
 * `onboarding`: tem conta, mas ainda não tem plano (todo plano é pago). `unavailable`: tem
 * sessão, mas a API não respondeu nem depois de esperar (não dá para saber se tem plano).
 */
export type SessionStatus = "loading" | "signedOut" | "onboarding" | "signedIn" | "unavailable";

type SessionValue = {
  status: SessionStatus;
  /** `false` no protótipo (sem API e Supabase): sem login, com os dados de exemplo. */
  live: boolean;
  /**
   * Lê de novo a sessão e o plano (depois de entrar ou de escolher o plano). `showLoading` volta
   * para "Preparando sua conta…" enquanto lê (o "Tentar de novo").
   */
  refresh: (options?: { showLoading?: boolean }) => Promise<void>;
  /** `everywhere` encerra também as sessões dos outros aparelhos (se não der, lança e não sai). */
  signOut: (options?: { everywhere?: boolean }) => Promise<void>;
};

const SessionContext = createContext<SessionValue | null>(null);

/**
 * Esperas entre as tentativas de ler o plano: a API de teste dorme quando fica parada e leva
 * até ~50 s para acordar. Somam ~1 min antes de desistir.
 */
const RETRY_WAITS = [2_000, 4_000, 8_000, 12_000, 16_000, 18_000];
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const isUnauthorized = (error: unknown) =>
  error instanceof ApiError && error.code === "unauthorized";

/** O plano, tentando de novo enquanto a API acorda. Sessão recusada (401) não repete. */
async function fetchPlanPatiently(): Promise<MyPlan> {
  for (const wait of RETRY_WAITS) {
    try {
      return await fetchMyPlan();
    } catch (error) {
      if (isUnauthorized(error)) throw error;
      await sleep(wait);
    }
  }
  return fetchMyPlan();
}

/**
 * Área da sessão salva: sem sessão, entrada; sem plano, onboarding; com plano, o app. Se a API
 * não responder, nunca abre o app no escuro (uma conta nova cairia direto nele, sem plano).
 */
async function resolveStatus(): Promise<{
  status: Exclude<SessionStatus, "loading">;
  plan?: MyPlan;
}> {
  const { data, error } = await getSupabase().auth.getSession();
  if (!data.session) {
    // Token vencido e o Supabase fora do ar: a sessão continua guardada, só não deu para renovar.
    const isStillStored = error !== null && storedUserId() !== null;
    return { status: isStillStored ? "unavailable" : "signedOut" };
  }
  try {
    const plan = await fetchPlanPatiently();
    return { status: plan.plan ? "signedIn" : "onboarding", plan };
  } catch (failure) {
    if (!isUnauthorized(failure)) return { status: "unavailable" };
    // Só a deste navegador: os outros aparelhos da pessoa continuam com a sessão deles.
    await endLocalSession();
    return { status: "signedOut" };
  }
}

export function SessionProvider({
  children,
  onForgetAccount,
  onSignedOut,
}: {
  children: ReactNode;
  /** Zera o que as telas guardam da conta fora do cache das consultas. */
  onForgetAccount?: () => void;
  /** A pessoa saiu (diferente de abrir o site sem sessão, que pode ser um cadastro no meio). */
  onSignedOut?: () => void;
}) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<SessionStatus>(isLive ? "loading" : "signedIn");
  /** Cada leitura da sessão tem um número: a resposta de uma leitura antiga não vale mais. */
  const latestRead = useRef(0);

  /** Sair: o cache e a cópia dele no navegador são desta conta e não podem passar para outra. */
  const forgetAccount = () => {
    queryClient.clear();
    clearPersistedQueries();
    onForgetAccount?.();
  };

  /** Lê a sessão e o plano. `isOpen`: o app já está aberto e não some se a API não responder. */
  const readStatus = async ({ isOpen = false }: { isOpen?: boolean } = {}) => {
    latestRead.current += 1;
    const read = latestRead.current;
    const { status: next, plan } = await resolveStatus();
    if (read !== latestRead.current || (isOpen && next === "unavailable")) return;
    if (plan) queryClient.setQueryData(MY_PLAN_KEY, plan);
    // Sessão vencida: o que ficou no navegador é de uma conta que não está mais aberta.
    if (next === "signedOut") forgetAccount();
    setStatus(next);
  };

  const closeSession = () => {
    latestRead.current += 1;
    forgetAccount();
    onSignedOut?.();
    setStatus("signedOut");
  };

  const openSavedSession = useEffectEvent(() => {
    wakeApi();
    // O cache ao abrir é só o restaurado, que já é desta sessão (ou nada).
    if (cacheOwner() === null) setCacheOwner(storedUserId());
    // Plano desta conta já guardado (visita anterior): abre o app na hora, com as telas do cache,
    // e confirma com a API por trás. Se a API não responder, continua no app com o que tem.
    const cached = queryClient.getQueryData<MyPlan>(MY_PLAN_KEY);
    const isOpen = Boolean(cached?.plan && storedUserId());
    if (isOpen) setStatus("signedIn");
    void readStatus({ isOpen });
  });

  const handleSignedIn = useEffectEvent((userId: string) => {
    const previous = cacheOwner();
    // O Supabase repete o aviso a cada volta para a aba: com o app aberto na mesma conta, ler de
    // novo só arriscaria trocar a tela aberta por um erro.
    if (previous === userId && status === "signedIn") return;
    // Outra conta entrou sem sair da anterior (outra aba): os dados em memória não são dela.
    // Sem dono conhecido, qualquer dado na memória é tratado como de outra conta.
    const hasData = queryClient.getQueryCache().getAll().length > 0;
    if (previous !== userId && (previous !== null || hasData)) forgetAccount();
    // A tela aberta ainda mostra a conta anterior: some até o plano da nova chegar.
    if (previous !== null && previous !== userId) setStatus("loading");
    setCacheOwner(userId);
    void readStatus();
  });

  const handleSignedOut = useEffectEvent(closeSession);

  useEffect(() => {
    if (!isLive) return;
    // Logo depois da hidratação (o servidor desenha "carregando": o primeiro desenho tem de bater).
    const opening = setTimeout(openSavedSession, 0);
    const { data } = getSupabase().auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_OUT") handleSignedOut();
      const userId = session?.user.id;
      // Fora do callback: o Supabase pede para não chamar o client dentro dele.
      if (event === "SIGNED_IN" && userId) setTimeout(() => handleSignedIn(userId), 0);
    });
    return () => {
      clearTimeout(opening);
      data.subscription.unsubscribe();
    };
  }, []);

  const value: SessionValue = {
    status,
    live: isLive,
    refresh: async ({ showLoading = false } = {}) => {
      if (showLoading) setStatus("loading");
      await readStatus();
    },
    signOut: async ({ everywhere = false } = {}) => {
      if (isLive) await (everywhere ? endAllSessions() : endLocalSession());
      closeSession();
    },
  };
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext);
  if (!value) throw new Error("useSession fora do <SessionProvider>");
  return value;
}
