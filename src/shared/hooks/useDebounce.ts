import { useEffect, useState } from "react";

/** Valor que só muda depois de `ms` sem alterações (buscas enquanto digita). */
export function useDebounce<T>(valor: T, ms: number): T {
  const [atrasado, setAtrasado] = useState(valor);
  useEffect(() => {
    const t = setTimeout(() => setAtrasado(valor), ms);
    return () => clearTimeout(t);
  }, [valor, ms]);
  return atrasado;
}
