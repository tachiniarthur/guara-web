import { QueryClient } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  cacheOwner,
  clearPersistedQueries,
  persistQueries,
  restorePersistedQueries,
  storedUserId,
} from "./query-persist";

const login = (id: string) =>
  localStorage.setItem("sb-projeto-auth-token", JSON.stringify({ user: { id } }));

describe("cópia do cache no navegador", () => {
  afterEach(() => {
    clearPersistedQueries();
    localStorage.clear();
    vi.useRealTimers();
  });

  it("lê o id de quem entrou na sessão do Supabase", () => {
    expect(storedUserId()).toBeNull();
    login("u1");
    expect(storedUserId()).toBe("u1");
  });

  it("salva só as respostas da API e devolve só para a mesma conta", () => {
    vi.useFakeTimers();
    login("u1");
    const client = new QueryClient();
    const stop = persistQueries(client);
    client.setQueryData(["api", "/v1/screens/goals"], { data: [] });
    client.setQueryData(["outra", "coisa"], 1);
    vi.advanceTimersByTime(1_100);
    stop();

    const same = new QueryClient();
    expect(restorePersistedQueries(same)).toBe(true);
    expect(same.getQueryData(["api", "/v1/screens/goals"])).toEqual({ data: [] });
    expect(same.getQueryData(["outra", "coisa"])).toBeUndefined();
    // Aparece na hora, mas busca de novo quando a tela usar.
    expect(same.getQueryState(["api", "/v1/screens/goals"])?.isInvalidated).toBe(true);

    login("u2");
    const other = new QueryClient();
    expect(restorePersistedQueries(other)).toBe(false);
    expect(other.getQueryData(["api", "/v1/screens/goals"])).toBeUndefined();
  });

  it("perfil, lançamentos e detalhes nunca vão para o navegador", () => {
    vi.useFakeTimers();
    login("u1");
    const client = new QueryClient();
    const stop = persistQueries(client);
    client.setQueryData(["api", "/v1/screens/home"], { greeting: "Bom dia." });
    client.setQueryData(["api", "/v1/me"], { phone: "+5511900000000" });
    client.setQueryData(["api", "/v1/screens/profile"], { phone: "+5511900000000" });
    client.setQueryData(["api", "/v1/screens/transactions/days"], { days: ["Farmácia"] });
    vi.advanceTimersByTime(1_100);
    stop();
    const saved = localStorage.getItem("guara:consultas:v1");
    expect(saved).toContain("Bom dia.");
    expect(saved).not.toMatch(/\+5511|Farmácia/);
  });

  it("a cópia vale por um dia", () => {
    vi.useFakeTimers({ now: new Date("2026-11-05T08:00:00-03:00") });
    login("u1");
    const client = new QueryClient();
    const stop = persistQueries(client);
    client.setQueryData(["api", "/v1/me/plan"], { plan: "pro" });
    vi.advanceTimersByTime(1_100);
    stop();
    vi.setSystemTime(new Date("2026-11-06T09:00:00-03:00"));
    expect(restorePersistedQueries(new QueryClient())).toBe(false);
    expect(localStorage.getItem("guara:consultas:v1")).toBeNull();
  });

  it("resposta por tela de outro dia não volta: os textos dela são do dia em que foi montada", () => {
    vi.useFakeTimers({ now: new Date("2026-11-05T23:50:00-03:00") });
    login("u1");
    const client = new QueryClient();
    const stop = persistQueries(client);
    client.setQueryData(["api", "/v1/screens/home"], { greeting: "Boa noite." });
    client.setQueryData(["api", "/v1/me/plan"], { plan: "pro" });
    vi.advanceTimersByTime(1_100);
    stop();

    vi.setSystemTime(new Date("2026-11-06T08:00:00-03:00"));
    const nextDay = new QueryClient();
    expect(restorePersistedQueries(nextDay)).toBe(true);
    expect(nextDay.getQueryData(["api", "/v1/screens/home"])).toBeUndefined();
    expect(nextDay.getQueryData(["api", "/v1/me/plan"])).toEqual({ plan: "pro" });
  });

  it("não grava o cache de uma conta em nome de outra que entrou depois", () => {
    vi.useFakeTimers();
    login("u1");
    const client = new QueryClient();
    const stop = persistQueries(client);
    client.setQueryData(["api", "/v1/me/plan"], { plan: "pro" });
    vi.advanceTimersByTime(1_100);
    expect(cacheOwner()).toBe("u1");

    // Outra aba troca a sessão do navegador sem sair; o cache em memória ainda é da u1.
    login("u2");
    client.setQueryData(["api", "/v1/screens/goals"], { data: ["da u1"] });
    vi.advanceTimersByTime(1_100);
    // A memória da u1 foi apagada e nada dela ficou gravado.
    expect(client.getQueryData(["api", "/v1/screens/goals"])).toBeUndefined();
    expect(localStorage.getItem("guara:consultas:v1")).toBeNull();
    expect(cacheOwner()).toBe("u2");

    // Mais mudanças depois disso (agora da u2) continuam sem nada da u1.
    client.setQueryData(["api", "/v1/me/plan"], { plan: "basic" });
    vi.advanceTimersByTime(1_100);
    stop();
    const restored = new QueryClient();
    expect(restorePersistedQueries(restored)).toBe(true);
    expect(restored.getQueryData(["api", "/v1/me/plan"])).toEqual({ plan: "basic" });
    expect(restored.getQueryData(["api", "/v1/screens/goals"])).toBeUndefined();
  });

  it("some ao sair da conta", () => {
    vi.useFakeTimers();
    login("u1");
    const client = new QueryClient();
    const stop = persistQueries(client);
    client.setQueryData(["api", "/v1/me/plan"], { plan: "pro" });
    vi.advanceTimersByTime(1_100);
    stop();
    clearPersistedQueries();
    expect(restorePersistedQueries(new QueryClient())).toBe(false);
  });

  it("ao sair, apaga também o layout, as sugestões adiadas e as stores da conta", () => {
    localStorage.setItem("guara:layout:home", '{"version":1,"blocks":[],"pending":true}');
    localStorage.setItem("guara:layout:spending", "{}");
    sessionStorage.setItem("guara:sugestoes-vistas", '["imobiliaria"]');
    localStorage.setItem("guara-saved-simulations", '{"state":{"items":[{"id":"s1"}]}}');
    sessionStorage.setItem("guara-profile-answers", "{}");
    localStorage.setItem("guara-settings", "{}");
    localStorage.setItem("outra-coisa", "fica");
    clearPersistedQueries();
    expect(localStorage.getItem("guara-saved-simulations")).toBeNull();
    expect(sessionStorage.getItem("guara-profile-answers")).toBeNull();
    // Preferência do aparelho (tamanho do texto), não da conta.
    expect(localStorage.getItem("guara-settings")).toBe("{}");
    expect(localStorage.getItem("guara:layout:home")).toBeNull();
    expect(localStorage.getItem("guara:layout:spending")).toBeNull();
    expect(sessionStorage.getItem("guara:sugestoes-vistas")).toBeNull();
    expect(localStorage.getItem("outra-coisa")).toBe("fica");
  });
});
