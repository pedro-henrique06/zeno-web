import type { BankTransaction } from '@/api/openFinance';

/**
 * Junta transações do banco aos lançamentos locais sem duplicar.
 *
 * - A chave de deduplicação é o externalId.
 * - Lançamentos manuais (sem externalId) nunca são alterados.
 * - Repetições dentro do próprio lote também são descartadas.
 */
export function mergeBankTransactions<T extends { externalId?: string | null }>(
  local: T[],
  incoming: BankTransaction[],
  toLocal: (transaction: BankTransaction) => T,
): T[] {
  const known = new Set<string>();
  for (const item of local) {
    if (item.externalId) known.add(item.externalId);
  }

  const novos: T[] = [];
  for (const transaction of incoming) {
    if (known.has(transaction.externalId)) continue;
    known.add(transaction.externalId);
    novos.push(toLocal(transaction));
  }

  return [...local, ...novos];
}
