import { StyleSheet, Text, type TextProps } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { fonte } from "@/core/theme/tokens";

type Variante = "corpo" | "titulo" | "subtitulo" | "rotulo" | "legenda";

interface TxtProps extends TextProps {
  variante?: Variante;
  /** texto secundário (cor mais clara) */
  suave?: boolean;
  cor?: string;
  centro?: boolean;
}

/** Texto com as variantes tipográficas do tema. */
export function Txt({ variante = "corpo", suave, cor, centro, style, ...props }: TxtProps) {
  const { cores } = useTheme();
  const color = cor ?? (suave || variante === "legenda" ? cores.text2 : cores.text1);
  return (
    <Text
      {...props}
      style={[estilos[variante], { color }, centro && estilos.centro, style]}
      accessibilityRole={variante === "titulo" ? "header" : props.accessibilityRole}
    />
  );
}

const estilos = StyleSheet.create({
  corpo: { fontSize: fonte.base, lineHeight: 22 },
  titulo: { fontSize: fonte.titulo, fontWeight: "700", lineHeight: 28 },
  subtitulo: { fontSize: fonte.subtitulo, fontWeight: "600", lineHeight: 24 },
  rotulo: { fontSize: fonte.rotulo, fontWeight: "600" },
  legenda: { fontSize: fonte.legenda, lineHeight: 16 },
  centro: { textAlign: "center" },
});
