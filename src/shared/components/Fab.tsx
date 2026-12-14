import { Pressable, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco } from "@/core/theme/tokens";

import { Icon, type IconName } from "./Icon";

/** Botão flutuante de ação principal (ex.: "novo registro"). Esconda-o conforme a permissão. */
export function Fab({ icone = "add", rotulo, onPress }: { icone?: IconName; rotulo: string; onPress: () => void }) {
  const { cores } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      android_ripple={{ color: "#ffffff33", borderless: true }}
      style={[estilos.fab, { backgroundColor: cores.primary, bottom: espaco.lg + insets.bottom }]}
    >
      <Icon name={icone} size={28} color={cores.onPrimary} />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  fab: {
    position: "absolute", right: espaco.lg, width: 56, height: 56, borderRadius: 28,
    alignItems: "center", justifyContent: "center", elevation: 4,
    shadowColor: "#000", shadowOpacity: 0.2, shadowRadius: 6, shadowOffset: { width: 0, height: 3 },
  },
});
