import { z } from "zod";

/** Leitura de lançamentos, contas e categorias que Relatório e Assinaturas ainda montam no site. */

const cents = z.number().int();

export const ApiTransactionSchema = z.object({
  id: z.string(),
  accountId: z.string(),
  occurredOn: z.string(),
  occurredAt: z.string().nullable(),
  amountCents: cents,
  direction: z.enum(["debit", "credit"]),
  kind: z.string(),
  description: z.string(),
  merchantName: z.string().nullable(),
  categoryId: z.string().nullable(),
});
export type ApiTransaction = z.infer<typeof ApiTransactionSchema>;

export const AccountsSchema = z.object({
  data: z.array(
    z.object({ id: z.string(), type: z.string(), institutionName: z.string() }).loose(),
  ),
});
export type Accounts = z.infer<typeof AccountsSchema>;

export const CategoriesSchema = z.object({
  data: z.array(
    z
      .object({
        id: z.string(),
        name: z.string(),
        subcategories: z.array(z.object({ id: z.string(), name: z.string() })),
      })
      .loose(),
  ),
});
export type Categories = z.infer<typeof CategoriesSchema>;

export const AnomaliesSchema = z.object({
  data: z.array(z.object({ transaction: z.object({ id: z.string() }).loose() }).loose()),
});
export type Anomalies = z.infer<typeof AnomaliesSchema>;

/** Nome de cada categoria e subcategoria pelo id. */
export function categoryNames(categories: Categories) {
  const names = new Map<string, string>();
  for (const category of categories.data) {
    names.set(category.id, category.name);
    for (const child of category.subcategories) names.set(child.id, child.name);
  }
  return names;
}

/** "Banco Dev crédito", "Banco Dev poupança", "Banco Dev". */
export function accountLabel(account: Accounts["data"][number] | undefined) {
  if (!account) return "—";
  if (account.type === "credit_card") return `${account.institutionName} crédito`;
  if (account.type === "savings") return `${account.institutionName} poupança`;
  return account.institutionName;
}
