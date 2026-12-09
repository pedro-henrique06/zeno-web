import * as WebBrowser from 'expo-web-browser';
import { createConnectSession } from '@/api/openFinance';

/** Deve bater com o esquema do app (app.json: "scheme": "zeno") e com o redirect gerado pelo backend. */
export const OPEN_FINANCE_CALLBACK_URL = 'zeno://openfinance/callback';

/**
 * Abre a autorização do banco no navegador do sistema e volta ao app.
 * "returned" só indica que o usuário voltou: confirme a conexão com listBankConnections().
 */
export async function openBankConnection(): Promise<'returned' | 'cancelled'> {
  const { url } = await createConnectSession();
  const result = await WebBrowser.openAuthSessionAsync(url, OPEN_FINANCE_CALLBACK_URL);
  return result.type === 'success' ? 'returned' : 'cancelled';
}
