"use client";

import { useEffect, useState } from "react";

import { Icon } from "@/components/ui/icon";
import { SearchField } from "@/components/ui/search-field";
import { bankBrand, matchesBank } from "@/lib/banks";
import { useOnboardingBanks } from "@/stores/onboarding-banks";

import { banks, pickerBanks } from "../data";
import { usePlanBanks } from "../use-plan-banks";
import { BankTile, type BankTileStatus } from "./bank-tile";
import { PlanUsage } from "./plan-usage";

/**
 * Busca e lista dos bancos para conectar pelo Open Finance. No limite do plano, os que faltam ficam
 * travados até a pessoa desconectar um.
 */
export function BankPicker() {
  const connected = useOnboardingBanks((state) => state.connected);
  const justConnected = useOnboardingBanks((state) => state.justConnected);
  const disconnect = useOnboardingBanks((state) => state.disconnect);
  const dismissNotice = useOnboardingBanks((state) => state.dismissNotice);
  const plan = usePlanBanks();
  const [search, setSearch] = useState("");
  // O aviso "X conectado" vale só para esta visita à lista.
  useEffect(() => dismissNotice, [dismissNotice]);

  const isFull = plan !== null && connected.length >= plan.limit;
  // A busca olha todos os bancos, inclusive os que ficam fora da lista.
  const found = search.trim()
    ? banks.filter((bank) => matchesBank(bank, search))
    : pickerBanks(connected);
  const statusOf = (bankId: string): BankTileStatus => {
    if (connected.includes(bankId)) return "connected";
    return isFull ? "locked" : "available";
  };

  return (
    <>
      <SearchField
        size="lg"
        label="Buscar banco"
        placeholder="Buscar banco ou corretora"
        value={search}
        onValueChange={setSearch}
      />
      {justConnected && (
        <ConnectedNotice bankName={bankBrand(justConnected).name} canConnectMore={!isFull} />
      )}
      {found.length > 0 ? (
        <div className="grid grid-cols-2 items-start gap-2.5">
          {found.map((bank) => (
            <BankTile
              key={bank.id}
              bank={bank}
              status={statusOf(bank.id)}
              onDisconnect={() => disconnect(bank.id)}
            />
          ))}
        </div>
      ) : (
        <p role="status" className="m-0 text-14 text-mist">
          Nenhum banco com “{search.trim()}”. Confira o nome ou escolha outro.
        </p>
      )}
      {plan && <PlanUsage count={connected.length} plan={plan} />}
    </>
  );
}

function ConnectedNotice({
  bankName,
  canConnectMore,
}: {
  bankName: string;
  canConnectMore: boolean;
}) {
  return (
    <p
      role="status"
      className="m-0 flex animate-fade-up items-center gap-2 rounded-tile bg-folha-bg px-3.5 py-3 text-14 text-sand"
    >
      <span className="text-folha">
        <Icon name="check" size={18} strokeWidth={2.4} />
      </span>
      {bankName} conectado.{canConnectMore && " Quer conectar outro?"}
    </p>
  );
}
