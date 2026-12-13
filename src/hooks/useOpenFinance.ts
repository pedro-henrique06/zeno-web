import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as openFinanceApi from '@/api/openFinance';
import { openBankConnection } from '@/lib/openFinance';

/** Tempo até o webhook connection.created chegar ao backend e a conexão aparecer na lista. */
const WEBHOOK_SETTLE_MS = 5000;

export function useOpenFinanceStatus() {
  return useQuery({ queryKey: ['openfinance-status'], queryFn: openFinanceApi.getOpenFinanceStatus });
}

/** Bancos que combinam com o texto digitado. Só busca a partir de 2 letras. */
export function useSearchBanks(query: string) {
  const term = query.trim();
  return useQuery({
    queryKey: ['openfinance-banks', term],
    queryFn: () => openFinanceApi.searchBanks(term),
    enabled: term.length >= 2,
    staleTime: 5 * 60 * 1000,
  });
}

/**
 * Abre a autorização do banco escolhido no navegador seguro e lê o retorno.
 * A conexão só aparece depois do webhook, por isso a lista é atualizada de novo após uma pausa.
 */
export function useConnectOpenFinance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bankId?: string) => openBankConnection(bankId),
    onSettled: (result) => {
      queryClient.invalidateQueries({ queryKey: ['openfinance-status'] });
      if (result === 'connected') {
        setTimeout(() => queryClient.invalidateQueries({ queryKey: ['openfinance-status'] }), WEBHOOK_SETTLE_MS);
      }
    },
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
