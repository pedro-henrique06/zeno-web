import apiClient, { unwrap } from './client';
import type { ApiResponse, OpenFinanceStatus, OpenFinanceSyncResult } from '@/types';

// O backend serializa enums como texto (JsonStringEnumConverter), por isso o tipo abaixo é string.
export type BankConnectionStatus = 'Pending' | 'Connected' | 'Error' | 'Disconnected';

export interface ConnectSession {
  /** cs_... */
  id: string;
  /** connect_url que o app abre no navegador. */
  url: string;
  expiresAt: string | null;
}

export interface BankConnection {
  id: string;
  /** Dono da conexão, como o backend a enxerga. O backend já devolve só as conexões do usuário logado. */
  userId: string | null;
  institutionName: string;
  status: BankConnectionStatus;
  lastSyncAt: string | null;
}

/** Conexões bancárias do usuário logado. */
export function listBankConnections(): Promise<BankConnection[]> {
  return unwrap(apiClient.get<ApiResponse<BankConnection[]>>('/openfinance/connections'));
}

export interface BankConnector {
  /** connector_id: é o bankId que vai para a sessão de conexão. */
  id: string;
  name: string;
  access: string;
  type: string;
}

/** Bancos disponíveis para conexão, pelo nome. O backend exige pelo menos 2 letras. */
export function searchBanks(query: string): Promise<BankConnector[]> {
  return unwrap(apiClient.get<ApiResponse<BankConnector[]>>('/openfinance/banks', { params: { q: query } }));
}

/** Cria a sessão de autorização. O app abre `url` no navegador. 402 se o usuário não tem plano pago. */
export function createConnectSession(bankId?: string): Promise<ConnectSession> {
  return unwrap(apiClient.post<ApiResponse<ConnectSession>>('/openfinance/connect', { bankId }));
}

export async function deleteBankConnection(connectionId: string): Promise<void> {
  await apiClient.delete(`/openfinance/connections/${encodeURIComponent(connectionId)}`);
}

/** Conectado se houver pelo menos uma conexão ativa. */
export async function getOpenFinanceStatus(): Promise<OpenFinanceStatus> {
  const connections = await listBankConnections();
  return { connected: connections.some((c) => c.status === 'Connected') };
}

/**
 * Importa como lançamentos as transações efetivadas e as faturas de cartão das conexões.
 * Itens já importados são ignorados. Sem datas, o backend usa os últimos 90 dias.
 */
export function syncOpenFinance(): Promise<OpenFinanceSyncResult> {
  return unwrap(apiClient.post<ApiResponse<OpenFinanceSyncResult>>('/openfinance/sync', {}));
}

/** Desconecta todos os bancos do usuário. */
export async function disconnectOpenFinance(): Promise<void> {
  const connections = await listBankConnections();
  for (const connection of connections) {
    await deleteBankConnection(connection.id);
  }
}
