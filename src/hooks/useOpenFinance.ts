import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as WebBrowser from 'expo-web-browser';
import * as openFinanceApi from '@/api/openFinance';

export function useOpenFinanceStatus() {
  return useQuery({ queryKey: ['openfinance-status'], queryFn: openFinanceApi.getOpenFinanceStatus });
}

/** Pega a URL de autorização no servidor e abre a página do Banco MCP. Ao fechar, atualiza o status. */
export function useConnectOpenFinance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const url = await openFinanceApi.getAuthorizationUrl();
      await WebBrowser.openBrowserAsync(url);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['openfinance-status'] }),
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

export function useDisconnectOpenFinance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => openFinanceApi.disconnectOpenFinance(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['openfinance-status'] }),
  });
}
