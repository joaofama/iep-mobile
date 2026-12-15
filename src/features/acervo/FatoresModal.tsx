import { Modal, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco, raio } from "@/core/theme/tokens";
import { Button, Txt } from "@/shared/components";

const FATORES: [string, string][] = [
  ["Simples", "Fácil de entender na primeira vez. Evite detalhes que desviam a atenção do ponto principal."],
  ["Relevante", "Está diretamente ligada ao ensino. O ouvinte percebe logo a relação entre a história e a lição."],
  ["Adequada ao público", "Usa situações, objetos e experiências conhecidas por quem ouve — idade, cultura e realidade."],
  ["Vívida", "Desperta imagens e emoções. Toca o coração e faz o ponto ser lembrado por muito tempo."],
];

/** "Quatro fatores que tornam uma ilustração eficaz" (o mesmo texto do site). */
export function FatoresModal({ visivel, onFechar }: { visivel: boolean; onFechar: () => void }) {
  const { cores } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={onFechar}>
      <Pressable style={estilos.fundo} onPress={onFechar} accessibilityLabel="Fechar" />
      <View style={[estilos.caixa, { backgroundColor: cores.surface1, marginBottom: insets.bottom + espaco.xl }]}>
        <ScrollView contentContainerStyle={estilos.conteudo}>
          <Txt variante="subtitulo" accessibilityRole="header">Quatro fatores que tornam uma ilustração eficaz</Txt>
          {FATORES.map(([t, d], i) => (
            <View key={t} style={estilos.item}>
              <View style={[estilos.numero, { backgroundColor: cores.primarySoft }]}>
                <Txt variante="rotulo" cor={cores.primary}>{i + 1}</Txt>
              </View>
              <View style={estilos.flex}>
                <Txt variante="rotulo">{t}</Txt>
                <Txt suave>{d}</Txt>
              </View>
            </View>
          ))}
          <Button titulo="Entendi" onPress={onFechar} bloco />
        </ScrollView>
      </View>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  fundo: { ...StyleSheet.absoluteFill, backgroundColor: "#00000066" },
  caixa: { marginTop: "auto", marginHorizontal: espaco.lg, borderRadius: raio.lg, maxHeight: "80%" },
  conteudo: { padding: espaco.xl, gap: espaco.lg },
  item: { flexDirection: "row", gap: espaco.md },
  numero: { width: 30, height: 30, borderRadius: 15, alignItems: "center", justifyContent: "center" },
  flex: { flex: 1, gap: 2 },
});
