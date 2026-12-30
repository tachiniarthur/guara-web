import { bankBrands, type BankBrand } from "@/lib/banks";

/** Bancos que dá para conectar. */
export const banks: BankBrand[] = Object.values(bankBrands);

/** Fora da lista da etapa "Conecte seus bancos" (continuam conectáveis; só não aparecem ali). */
const HIDDEN_IN_PICKER = new Set(["caixa", "santander"]);

/** Os bancos da lista da etapa "Conecte seus bancos" (os conectados aparecem sempre). */
export function pickerBanks(connected: readonly string[]): BankBrand[] {
  return banks.filter((bank) => !HIDDEN_IN_PICKER.has(bank.id) || connected.includes(bank.id));
}

/** "O que o Guará acessa": o que ele lê do banco e o que nunca faz. */
export const bankAccess = {
  sees: ["Saldos e extratos", "Cartões e faturas", "Investimentos"],
  never: [
    "Ver ou guardar a senha do seu banco",
    "Fazer pagamentos, Pix ou transferências",
    "Mover o seu dinheiro",
  ],
};
