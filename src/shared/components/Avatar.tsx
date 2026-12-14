import { Image, StyleSheet, View } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { iniciais } from "@/core/utils/masks";

import { Txt } from "./Txt";

/** Foto do usuário ou, sem foto, as iniciais do nome. */
export function Avatar({ nome, fotoUrl, tamanho = 48 }: { nome: string; fotoUrl?: string | null; tamanho?: number }) {
  const { cores } = useTheme();
  const forma = { width: tamanho, height: tamanho, borderRadius: tamanho / 2 };
  if (fotoUrl) return <Image source={{ uri: fotoUrl }} style={forma} accessibilityLabel={`Foto de ${nome}`} />;
  return (
    <View style={[estilos.base, forma, { backgroundColor: cores.primarySoft }]} accessibilityLabel={`Avatar de ${nome}`}>
      <Txt style={{ fontSize: tamanho * 0.38, fontWeight: "700" }} cor={cores.primary}>{iniciais(nome)}</Txt>
    </View>
  );
}

const estilos = StyleSheet.create({ base: { alignItems: "center", justifyContent: "center" } });
