import type { QueryKey } from "@tanstack/react-query";
import type { ReactElement } from "react";
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco } from "@/core/theme/tokens";
import type { PagedResult, ParametrosPagina } from "@/models/Comum";
import { usePaginada } from "@/shared/hooks/usePaginada";

import { EmptyState, ErrorState, Loading } from "./States";

interface InfiniteListProps<T> {
  chave: QueryKey;
  buscar: (p: ParametrosPagina, signal: AbortSignal) => Promise<PagedResult<T>>;
  renderItem: (item: T) => ReactElement;
  keyExtractor: (item: T) => string;
  vazio: { titulo: string; texto?: string };
  cabecalho?: ReactElement;
}

/** FlatList paginada: carrega no fim, puxar para atualizar e estados de carregando/erro/vazio. */
export function InfiniteList<T>({ chave, buscar, renderItem, keyExtractor, vazio, cabecalho }: InfiniteListProps<T>) {
  const { cores } = useTheme();
  const q = usePaginada(chave, buscar);

  if (q.isPending) return <Loading />;
  if (q.isError && !q.itens.length) return <ErrorState erro={q.error} onTentar={() => void q.refetch()} />;

  return (
    <FlatList
      data={q.itens}
      keyExtractor={keyExtractor}
      renderItem={({ item }) => renderItem(item)}
      ListHeaderComponent={cabecalho}
      ListEmptyComponent={<EmptyState titulo={vazio.titulo} texto={vazio.texto} />}
      ListFooterComponent={q.isFetchingNextPage ? <ActivityIndicator style={estilos.rodape} color={cores.primary} /> : undefined}
      onEndReached={() => { if (q.hasNextPage && !q.isFetchingNextPage) void q.fetchNextPage(); }}
      onEndReachedThreshold={0.4}
      refreshControl={<RefreshControl refreshing={q.isRefetching && !q.isFetchingNextPage} onRefresh={() => void q.refetch()} tintColor={cores.primary} colors={[cores.primary]} />}
      contentContainerStyle={estilos.conteudo}
      ItemSeparatorComponent={() => <View style={{ height: espaco.sm }} />}
    />
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: espaco.lg, flexGrow: 1 },
  rodape: { marginVertical: espaco.lg },
});
