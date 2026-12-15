import { Pressable, StyleSheet, Switch, View } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { ALVO_TOQUE, espaco } from "@/core/theme/tokens";

import { Txt } from "./Txt";

/** Opção liga/desliga com título e descrição; a linha toda é tocável. */
export function SwitchRow({ titulo, descricao, valor, onChange, desabilitado }: {
  titulo: string;
  descricao?: string;
  valor: boolean;
  onChange: (v: boolean) => void;
  desabilitado?: boolean;
}) {
  const { cores } = useTheme();
  return (
    <Pressable
      onPress={() => !desabilitado && onChange(!valor)}
      accessibilityRole="switch"
      accessibilityState={{ checked: valor, disabled: !!desabilitado }}
      accessibilityLabel={titulo}
      accessibilityHint={descricao}
      style={[estilos.linha, desabilitado && { opacity: 0.55 }]}
    >
      <View style={estilos.textos}>
        <Txt variante="rotulo">{titulo}</Txt>
        {descricao && <Txt variante="legenda">{descricao}</Txt>}
      </View>
      <Switch
        value={valor}
        onValueChange={onChange}
        disabled={desabilitado}
        trackColor={{ true: cores.primary, false: cores.surface3 }}
        thumbColor={cores.surface1}
        accessibilityElementsHidden
        importantForAccessibility="no"
      />
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  linha: { minHeight: ALVO_TOQUE, flexDirection: "row", alignItems: "center", gap: espaco.md },
  textos: { flex: 1, gap: espaco.xxs },
});
