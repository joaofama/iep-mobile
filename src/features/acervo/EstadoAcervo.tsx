import type { ReactElement } from "react";

import { ErrorState, Loading } from "@/shared/components";

import { useAcervo } from "./hooks";

/** Mostra carregando/erro do acervo; com dados, renderiza o conteúdo. */
export function EstadoAcervo({ children }: { children: () => ReactElement }) {
  const acervo = useAcervo();
  if (acervo.isPending) return <Loading texto="Carregando o acervo…" />;
  if (acervo.isError && !acervo.data) return <ErrorState erro={acervo.error} onTentar={() => void acervo.refetch()} />;
  return children();
}
