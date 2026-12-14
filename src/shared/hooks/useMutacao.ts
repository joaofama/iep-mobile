import { useMutation, useQueryClient, type QueryKey } from "@tanstack/react-query";

/** useMutation que, no sucesso, invalida todos os recursos afetados (listas e detalhes). */
export function useMutacao<TDados, TVars>(fn: (vars: TVars) => Promise<TDados>, afeta: QueryKey[]) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async () => {
      await Promise.all(afeta.map((queryKey) => qc.invalidateQueries({ queryKey })));
    },
  });
}
