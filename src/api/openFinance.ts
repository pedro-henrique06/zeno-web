import apiClient, { unwrap } from './client';
import type { ApiResponse, OpenFinanceAuthorization, OpenFinanceStatus, OpenFinanceSyncResult } from '@/types';

export function getOpenFinanceStatus(): Promise<OpenFinanceStatus> {
  return unwrap(apiClient.get<ApiResponse<OpenFinanceStatus>>('/openfinance/connection'));
}

/** URL da página do Banco MCP onde o usuário escolhe o banco e autoriza o acesso. */
export async function getAuthorizationUrl(): Promise<string> {
  const data = await unwrap(apiClient.post<ApiResponse<OpenFinanceAuthorization>>('/openfinance/connection/authorize'));
  return data.authorizationUrl;
}

/** Importa as transações e faturas dos últimos 30 dias como lançamentos. Itens já importados são ignorados. */
export function syncOpenFinance(): Promise<OpenFinanceSyncResult> {
  return unwrap(apiClient.post<ApiResponse<OpenFinanceSyncResult>>('/openfinance/sync', {}));
}

export async function disconnectOpenFinance(): Promise<void> {
  await apiClient.delete('/openfinance/connection');
}
