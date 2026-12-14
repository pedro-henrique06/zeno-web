import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as WebBrowser from 'expo-web-browser';
import * as openFinanceApi from '@/api/openFinance';

const CONNECTIONS_KEY = ['openfinance-connections'];

export function useBankConnections() {
  return useQuery({ queryKey: CONNECTIONS_KEY, queryFn: openFinanceApi.listBankConnections });
}

/** Busca de bancos pelo nome. Só consulta com pelo menos 2 letras. */
export function useSearchBanks(query: string) {
  const term = query.trim();
  return useQuery({
    queryKey: ['openfinance-banks', term],
    queryFn: () => openFinanceApi.searchBanks(term),
    enabled: term.length >= 2,
    staleTime: 5 * 60_000,
  });
}

/** Abre a página do Banco MCP para autorizar o banco escolhido. Ao fechar, atualiza a lista. */
export function useConnectBank() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (bankId: string) => {
      const url = await openFinanceApi.createConnectUrl(bankId);
      await WebBrowser.openBrowserAsync(url);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: CONNECTIONS_KEY }),
  });
}

export function useSyncOpenFinance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => openFinanceApi.syncOpenFinance(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['entries'] });
      queryClient.invalidateQueries({ queryKey: ['summary'] });
      queryClient.invalidateQueries({ queryKey: ['balances'] });
      queryClient.invalidateQueries({ queryKey: ['balances-horizon'] });
    },
  });
}

export function useDisconnectBank() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (connectionId: string) => openFinanceApi.disconnectBank(connectionId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: CONNECTIONS_KEY }),
  });
}
