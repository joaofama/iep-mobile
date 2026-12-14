import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco } from "@/core/theme/tokens";

interface ScreenProps {
  children: ReactNode;
  /** rolagem com o conteúdo (padrão); false para telas com lista própria */
  rolar?: boolean;
  /** puxar para atualizar */
  onRefresh?: () => void;
  atualizando?: boolean;
  /** rodapé fixo (ex.: botão salvar), acima da área segura */
  rodape?: ReactNode;
}

/** Base das telas: fundo do tema, teclado, rolagem, pull-to-refresh e rodapé fixo. */
export function Screen({ children, rolar = true, onRefresh, atualizando = false, rodape }: ScreenProps) {
  const { cores } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={[estilos.raiz, { backgroundColor: cores.bg }]} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      {rolar ? (
        <ScrollView
          contentContainerStyle={estilos.conteudo}
          keyboardShouldPersistTaps="handled"
          refreshControl={onRefresh ? <RefreshControl refreshing={atualizando} onRefresh={onRefresh} tintColor={cores.primary} colors={[cores.primary]} /> : undefined}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={estilos.raiz}>{children}</View>
      )}
      {rodape && (
        <View style={[estilos.rodape, { borderTopColor: cores.border, backgroundColor: cores.surface1, paddingBottom: espaco.md + insets.bottom }]}>
          {rodape}
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1 },
  conteudo: { padding: espaco.lg, gap: espaco.lg, flexGrow: 1 },
  rodape: { borderTopWidth: StyleSheet.hairlineWidth, paddingHorizontal: espaco.lg, paddingTop: espaco.md },
});
