import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Animated, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco, raio } from "@/core/theme/tokens";

import { Txt } from "./components/Txt";

interface Aviso {
  id: number;
  mensagem: string;
  acao?: { rotulo: string; executar: () => void };
}

const Contexto = createContext<((mensagem: string, acao?: Aviso["acao"]) => void) | null>(null);

/** Aviso na base da tela com ação opcional (ex.: "Excluído — Desfazer"), como o aviso do site. */
export function SnackbarProvider({ children }: { children: ReactNode }) {
  const { cores, escuro } = useTheme();
  const insets = useSafeAreaInsets();
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [opacidade] = useState(() => new Animated.Value(0));
  const seq = useRef(0);

  const mostrar = useCallback((mensagem: string, acao?: Aviso["acao"]) => {
    seq.current += 1;
    setAviso({ id: seq.current, mensagem, acao });
  }, []);

  useEffect(() => {
    if (!aviso) return;
    Animated.timing(opacidade, { toValue: 1, duration: 160, useNativeDriver: true }).start();
    const t = setTimeout(() => setAviso((a) => (a?.id === aviso.id ? null : a)), aviso.acao ? 6000 : 3000);
    return () => clearTimeout(t);
  }, [aviso, opacidade]);

  const valor = useMemo(() => mostrar, [mostrar]);

  return (
    <Contexto.Provider value={valor}>
      {children}
      {aviso && (
        <Animated.View
          pointerEvents="box-none"
          style={[estilos.area, { bottom: insets.bottom + 72, opacity: opacidade }]}
        >
          <View
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
            style={[estilos.caixa, { backgroundColor: escuro ? cores.surface3 : cores.text1 }]}
          >
            <Txt style={estilos.texto} cor={escuro ? cores.text1 : cores.bg}>{aviso.mensagem}</Txt>
            {aviso.acao && (
              <Pressable
                onPress={() => { aviso.acao?.executar(); setAviso(null); }}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={aviso.acao.rotulo}
              >
                <Txt variante="rotulo" cor={escuro ? cores.primary : cores.primarySoft}>{aviso.acao.rotulo.toUpperCase()}</Txt>
              </Pressable>
            )}
          </View>
        </Animated.View>
      )}
    </Contexto.Provider>
  );
}

export function useSnackbar() {
  const c = useContext(Contexto);
  if (!c) throw new Error("useSnackbar deve ser usado dentro de <SnackbarProvider>.");
  return c;
}

const estilos = StyleSheet.create({
  area: { position: "absolute", left: espaco.lg, right: espaco.lg },
  caixa: {
    flexDirection: "row", alignItems: "center", gap: espaco.md, borderRadius: raio.md,
    paddingHorizontal: espaco.lg, paddingVertical: espaco.md, elevation: 6,
    shadowColor: "#000", shadowOpacity: 0.25, shadowRadius: 8, shadowOffset: { width: 0, height: 3 },
  },
  texto: { flex: 1 },
});
