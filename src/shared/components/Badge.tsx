import { StyleSheet, View } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { corDoTom, espaco, fonte, raio, type Tom } from "@/core/theme/tokens";

import { Txt } from "./Txt";

export function Badge({ texto, tom = "neutral" }: { texto: string; tom?: Tom }) {
  const { cores } = useTheme();
  const { cor, fundo } = corDoTom(cores, tom);
  return (
    <View style={[estilos.badge, { backgroundColor: fundo }]}>
      <Txt style={estilos.texto} cor={cor}>{texto}</Txt>
    </View>
  );
}

const estilos = StyleSheet.create({
  badge: { alignSelf: "flex-start", borderRadius: raio.pill, paddingHorizontal: espaco.sm, paddingVertical: espaco.xxs },
  texto: { fontSize: fonte.legenda, fontWeight: "700" },
});
