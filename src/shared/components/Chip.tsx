import { Pressable, StyleSheet } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco, fonte, raio } from "@/core/theme/tokens";

import { Icon, type IconName } from "./Icon";
import { Txt } from "./Txt";

interface ChipProps {
  rotulo: string;
  ativo: boolean;
  onPress: () => void;
  icone?: IconName;
  /** cor quando ativo (padrão: primária) */
  cor?: string;
  contagem?: number;
}

/** Filtro liga/desliga em forma de pílula. */
export function Chip({ rotulo, ativo, onPress, icone, cor, contagem }: ChipProps) {
  const { cores } = useTheme();
  const c = cor ?? cores.primary;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: ativo }}
      accessibilityLabel={contagem !== undefined ? `${rotulo}, ${contagem}` : rotulo}
      hitSlop={4}
      style={[estilos.chip, { borderColor: ativo ? c : cores.border, backgroundColor: ativo ? cores.surface1 : cores.surface2 }]}
    >
      {icone && <Icon name={icone} size={16} color={ativo ? c : cores.text3} />}
      <Txt style={estilos.texto} cor={ativo ? c : cores.text2}>{rotulo}</Txt>
      {contagem !== undefined && <Txt style={estilos.contagem} cor={ativo ? c : cores.text3}>{contagem}</Txt>}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  chip: {
    minHeight: 40, flexDirection: "row", alignItems: "center", gap: espaco.xs,
    borderWidth: 1.5, borderRadius: raio.pill, paddingHorizontal: espaco.md,
  },
  texto: { fontSize: fonte.pequeno, fontWeight: "600" },
  contagem: { fontSize: fonte.legenda, fontWeight: "700" },
});
