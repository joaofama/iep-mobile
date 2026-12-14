import { ActivityIndicator, Platform, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { ALVO_TOQUE, espaco, fonte, raio } from "@/core/theme/tokens";

import { Icon, type IconName } from "./Icon";
import { Txt } from "./Txt";

type Variante = "primario" | "contorno" | "fantasma" | "perigo";

interface ButtonProps {
  titulo: string;
  onPress: () => void;
  variante?: Variante;
  icone?: IconName;
  carregando?: boolean;
  desabilitado?: boolean;
  pequeno?: boolean;
  /** ocupa a largura toda */
  bloco?: boolean;
  testID?: string;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  titulo, onPress, variante = "primario", icone, carregando, desabilitado, pequeno, bloco, testID, accessibilityLabel, style,
}: ButtonProps) {
  const { cores } = useTheme();
  const inativo = desabilitado || carregando;

  const fundo = { primario: cores.primary, perigo: cores.danger, contorno: "transparent", fantasma: "transparent" }[variante];
  const texto = { primario: cores.onPrimary, perigo: "#ffffff", contorno: cores.primary, fantasma: cores.primary }[variante];
  const borda = variante === "contorno" ? cores.primary : "transparent";

  return (
    <Pressable
      onPress={onPress}
      disabled={inativo}
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? titulo}
      accessibilityState={{ disabled: !!inativo, busy: !!carregando }}
      android_ripple={{ color: variante === "primario" || variante === "perigo" ? "#ffffff33" : cores.primarySoft }}
      style={({ pressed }) => [
        estilos.base,
        pequeno && estilos.pequeno,
        bloco && estilos.bloco,
        { backgroundColor: fundo, borderColor: borda, opacity: inativo ? 0.55 : pressed && Platform.OS === "ios" ? 0.75 : 1 },
        style,
      ]}
    >
      <View style={estilos.conteudo}>
        {carregando ? <ActivityIndicator color={texto} size="small" /> : icone && <Icon name={icone} size={pequeno ? 16 : 18} color={texto} />}
        <Txt style={[estilos.texto, pequeno && estilos.textoPequeno]} cor={texto}>{titulo}</Txt>
      </View>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  base: {
    minHeight: ALVO_TOQUE,
    paddingHorizontal: espaco.lg,
    borderRadius: raio.md,
    borderWidth: 1.5,
    justifyContent: "center",
    overflow: "hidden",
  },
  pequeno: { minHeight: 36, paddingHorizontal: espaco.md },
  bloco: { alignSelf: "stretch" },
  conteudo: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: espaco.sm },
  texto: { fontSize: fonte.base, fontWeight: "600" },
  textoPequeno: { fontSize: fonte.pequeno },
});
