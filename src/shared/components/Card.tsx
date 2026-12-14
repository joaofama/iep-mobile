import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco, raio } from "@/core/theme/tokens";

import { Txt } from "./Txt";

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { cores } = useTheme();
  return <View style={[estilos.card, { backgroundColor: cores.surface1, borderColor: cores.border }, style]}>{children}</View>;
}

/** Bloco com título (e descrição opcional) dentro de um Card. */
export function Section({ titulo, descricao, children }: { titulo: string; descricao?: string; children: ReactNode }) {
  return (
    <Card>
      <View style={estilos.cabecalho}>
        <Txt variante="subtitulo" accessibilityRole="header">{titulo}</Txt>
        {descricao && <Txt suave variante="legenda">{descricao}</Txt>}
      </View>
      <View style={estilos.corpo}>{children}</View>
    </Card>
  );
}

const estilos = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: raio.lg, padding: espaco.lg, gap: espaco.md },
  cabecalho: { gap: espaco.xxs },
  corpo: { gap: espaco.md },
});
