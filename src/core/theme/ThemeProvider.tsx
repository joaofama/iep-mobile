import { createContext, useContext, useMemo, type ReactNode } from "react";
import { useColorScheme } from "react-native";

import { claro, escuro, type Cores } from "./tokens";

interface Tema {
  cores: Cores;
  escuro: boolean;
}

const TemaContext = createContext<Tema | null>(null);

/** Segue o esquema claro/escuro do sistema. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const esquema = useColorScheme();
  const valor = useMemo<Tema>(
    () => ({ cores: esquema === "dark" ? escuro : claro, escuro: esquema === "dark" }),
    [esquema],
  );
  return <TemaContext.Provider value={valor}>{children}</TemaContext.Provider>;
}

export function useTheme(): Tema {
  const t = useContext(TemaContext);
  if (!t) throw new Error("useTheme deve ser usado dentro de <ThemeProvider>.");
  return t;
}
