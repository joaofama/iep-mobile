import { useInfiniteQuery, type QueryKey } from "@tanstack/react-query";
import { useMemo } from "react";

import { LIST_PAGE_SIZE } from "@/core/config/app";
import type { PagedResult, ParametrosPagina } from "@/models/Comum";

/** Lista paginada infinita sobre PagedResult<T>: devolve os itens achatados e o total. */
export function usePaginada<T>(
  chave: QueryKey,
  buscar: (p: ParametrosPagina, signal: AbortSignal) => Promise<PagedResult<T>>,
  pageSize = LIST_PAGE_SIZE,
) {
  const q = useInfiniteQuery({
    queryKey: [...chave, { pageSize }],
    initialPageParam: 1,
    queryFn: ({ pageParam, signal }) => buscar({ page: pageParam, pageSize }, signal),
    getNextPageParam: (ultima) => (ultima.page < ultima.totalPages ? ultima.page + 1 : undefined),
  });
  const itens = useMemo(() => q.data?.pages.flatMap((p) => p.items) ?? [], [q.data]);
  const total = q.data?.pages[0]?.totalItems ?? 0;
  return { ...q, itens, total };
}
