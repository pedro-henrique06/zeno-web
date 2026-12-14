import apiClient, { unwrap } from './client';
import type { ApiResponse, BankConnection, BankConnector, ConnectSession, OpenFinanceSyncResult } from '@/types';

export function listBankConnections(): Promise<BankConnection[]> {
  return unwrap(apiClient.get<ApiResponse<BankConnection[]>>('/openfinance/connections'));
}

/** Bancos disponíveis pelo nome. O backend exige pelo menos 2 letras. */
export function searchBanks(query: string): Promise<BankConnector[]> {
  return unwrap(apiClient.get<ApiResponse<BankConnector[]>>('/openfinance/banks', { params: { q: query.trim() } }));
}

/** URL da página do Banco MCP onde o usuário autoriza o banco escolhido. */
export async function createConnectUrl(bankId: string): Promise<string> {
  const session = await unwrap(apiClient.post<ApiResponse<ConnectSession>>('/openfinance/connect', { bankId }));
  return session.url;
}

/** Importa transações e faturas de todos os bancos conectados. Itens já importados são ignorados. */
export function syncOpenFinance(): Promise<OpenFinanceSyncResult> {
  return unwrap(apiClient.post<ApiResponse<OpenFinanceSyncResult>>('/openfinance/sync', {}));
}

export async function disconnectBank(connectionId: string): Promise<void> {
  await apiClient.delete(`/openfinance/connections/${encodeURIComponent(connectionId)}`);
}
