import { StyleSheet, View } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco, fonte, raio } from "@/core/theme/tokens";
import type { TipoRecurso } from "@/models/Recurso";
import { Icon, Txt } from "@/shared/components";

import { corDoTipo, TIPO } from "./tipos";

/** Selo do tipo (Ilustração / Experiência / Pensamento) na cor do tipo. */
export function SeloTipo({ tipo }: { tipo: TipoRecurso }) {
  const { cores } = useTheme();
  const cor = corDoTipo(cores, tipo);
  return (
    <View style={[estilos.selo, { borderColor: cor }]}>
      <Icon name={TIPO[tipo].icone} size={13} color={cor} />
      <Txt style={estilos.texto} cor={cor}>{TIPO[tipo].label}</Txt>
    </View>
  );
}

/** Selo do tópico. */
export function SeloTopico({ nome }: { nome: string }) {
  const { cores } = useTheme();
  return (
    <View style={[estilos.selo, { backgroundColor: cores.surface2, borderColor: cores.surface2 }]}>
      <Icon name="pricetag-outline" size={13} color={cores.text2} />
      <Txt style={estilos.texto} cor={cores.text2} numberOfLines={1}>{nome}</Txt>
    </View>
  );
}

const estilos = StyleSheet.create({
  selo: {
    flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start", maxWidth: "100%",
    borderWidth: 1, borderRadius: raio.pill, paddingHorizontal: espaco.sm, paddingVertical: 2,
  },
  texto: { fontSize: fonte.legenda, fontWeight: "600", flexShrink: 1 },
});
