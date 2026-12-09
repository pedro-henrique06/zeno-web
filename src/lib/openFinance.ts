import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { createConnectSession } from '@/api/openFinance';

/** Deve bater com o esquema do app (app.json: "scheme": "zeno") e com a página de retorno do backend. */
export const OPEN_FINANCE_CALLBACK_URL = 'zeno://openfinance/callback';

/**
 * connected: o banco autorizou. A conexão aparece em listBankConnections() depois que o webhook
 *            connection.created chegar, então recarregue a lista após alguns segundos.
 * error:     falha no banco. A mesma connect_url pode ser reaberta.
 * canceled:  o usuário saiu antes de concluir.
 */
export type ConnectResult = 'connected' | 'error' | 'canceled';

/** Abre a autorização do banco no navegador seguro e lê o status do retorno. */
export async function openBankConnection(bankId?: string): Promise<ConnectResult> {
  const { url } = await createConnectSession(bankId);
  const result = await WebBrowser.openAuthSessionAsync(url, OPEN_FINANCE_CALLBACK_URL);

  if (result.type !== 'success') return 'canceled';

  const status = Linking.parse(result.url).queryParams?.status;
  return status === 'connected' ? 'connected' : status === 'error' ? 'error' : 'canceled';
}
