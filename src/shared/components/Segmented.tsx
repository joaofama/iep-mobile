import { Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { ALVO_TOQUE, espaco, fonte, raio } from "@/core/theme/tokens";

import { Icon, type IconName } from "./Icon";
import { Txt } from "./Txt";

export interface OpcaoSegmentada<T extends string> {
  valor: T;
  rotulo: string;
  icone?: IconName;
  cor?: string;
}

/** Escolha única entre poucas opções, lado a lado. */
export function Segmented<T extends string>({ opcoes, valor, onChange, rotulo }: {
  opcoes: OpcaoSegmentada<T>[];
  valor: T;
  onChange: (v: T) => void;
  rotulo: string;
}) {
  const { cores } = useTheme();
  return (
    <View style={[estilos.grupo, { borderColor: cores.border, backgroundColor: cores.surface2 }]} accessibilityRole="radiogroup" accessibilityLabel={rotulo}>
      {opcoes.map((o) => {
        const ativo = o.valor === valor;
        const cor = o.cor ?? cores.primary;
        return (
          <Pressable
            key={o.valor}
            onPress={() => onChange(o.valor)}
            accessibilityRole="radio"
            accessibilityState={{ checked: ativo }}
            accessibilityLabel={o.rotulo}
            style={[estilos.opcao, ativo && { backgroundColor: cores.surface1, borderColor: cor }]}
          >
            {o.icone && <Icon name={o.icone} size={18} color={ativo ? cor : cores.text3} />}
            <Txt style={estilos.texto} cor={ativo ? cor : cores.text2} numberOfLines={1}>{o.rotulo}</Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  grupo: { flexDirection: "row", borderWidth: 1, borderRadius: raio.md, padding: 3, gap: 3 },
  opcao: {
    flex: 1, minHeight: ALVO_TOQUE - 6, alignItems: "center", justifyContent: "center", flexDirection: "row", gap: espaco.xs,
    borderRadius: raio.sm, borderWidth: 1.5, borderColor: "transparent", paddingHorizontal: espaco.xs,
  },
  texto: { fontSize: fonte.pequeno, fontWeight: "600" },
});
