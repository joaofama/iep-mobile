import { useCallback, useState } from "react";

/** Estado de formulário simples com erros por campo (para telas sem react-hook-form). */
export function useFormState<T extends Record<string, unknown>>(inicial: T) {
  const [valores, setValores] = useState<T>(inicial);
  const [erros, setErros] = useState<Partial<Record<keyof T, string>>>({});

  const definir = useCallback(<K extends keyof T>(campo: K, valor: T[K]) => {
    setValores((v) => ({ ...v, [campo]: valor }));
    setErros((e) => (e[campo] ? { ...e, [campo]: undefined } : e));
  }, []);

  const resetar = useCallback(() => { setValores(inicial); setErros({}); }, [inicial]);

  return { valores, erros, definir, setErros, resetar };
}
