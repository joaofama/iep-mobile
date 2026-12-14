import { QueryClient } from "@tanstack/react-query";

import { ApiError } from "@/core/utils/errors";

/**
 * Política de cache e de novas tentativas: erros 4xx da API não se resolvem tentando
 * de novo (permissão, validação, não encontrado); falhas de rede e 5xx tentam até 2x.
 */
export function deveRepetir(tentativas: number, erro: unknown): boolean {
  if (erro instanceof ApiError && erro.status >= 400 && erro.status < 500) return false;
  return tentativas < 2;
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: deveRepetir,
    },
    mutations: { retry: false },
  },
});
