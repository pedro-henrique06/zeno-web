import apiClient, { unwrap } from './client';

// O backend serializa enums como texto (JsonStringEnumConverter), por isso os tipos abaixo são strings.
export type BankConnectionStatus = 'Pending' | 'Connected' | 'Error' | 'Disconnected';
export type BankAccountType = 'Checking' | 'Savings' | 'CreditCard';
export type BankTransactionKind = 'Pix' | 'Debit' | 'Credit' | 'Transfer' | 'Other';

export interface ConnectSession {
  /** cs_... */
  id: string;
  /** connect_url que o app abre no navegador. */
  url: string;
  expiresAt: string | null;
}

export interface BankConnection {
  id: string;
  /** Dono da conexão (custom_label). Null se a conexão não tem dono conhecido. */
  userId: string | null;
  institutionName: string;
  status: BankConnectionStatus;
  lastSyncAt: string | null;
}

export interface BankAccount {
  id: string;
  connectionId: string;
  name: string;
  type: BankAccountType;
  balance: number;
  currency: string;
}

/** Valor negativo = saída, positivo = entrada. externalId evita duplicar lançamentos. */
export interface BankTransaction {
  externalId: string;
  accountId: string;
  /** yyyy-MM-dd */
  date: string;
  description: string;
  amount: number;
  category: string | null;
  kind: BankTransactionKind;
}

export interface OpenFinanceSync {
  accounts: BankAccount[];
  transactions: BankTransaction[];
  syncedAt: string;
}

/** Gera a sessão de autorização do banco. Lança erro 402 se o usuário não tem plano pago. */
export function createConnectSession(bankId?: string): Promise<ConnectSession> {
  return unwrap(apiClient.post('/openfinance/connect', { bankId }));
}

export function listBankConnections(): Promise<BankConnection[]> {
  return unwrap(apiClient.get('/openfinance/connections'));
}

export async function deleteBankConnection(connectionId: string): Promise<void> {
  await apiClient.delete(`/openfinance/connections/${encodeURIComponent(connectionId)}`);
}

/**
 * Busca contas e transações desde `from` (yyyy-MM-dd). Sem `from`, o backend usa os últimos 90 dias.
 */
export function syncBankConnection(connectionId: string, from?: string): Promise<OpenFinanceSync> {
  return unwrap(
    apiClient.get(`/openfinance/connections/${encodeURIComponent(connectionId)}/sync`, {
      params: from ? { from } : undefined,
    }),
  );
}
