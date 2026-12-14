import { ActivityIndicator, StyleSheet, View } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { corDoTom, espaco, raio, type Tom } from "@/core/theme/tokens";
import { getErrorMessage } from "@/core/utils/errors";

import { Button } from "./Button";
import { Icon, type IconName } from "./Icon";
import { Txt } from "./Txt";

export function Loading({ texto = "Carregando…" }: { texto?: string }) {
  const { cores } = useTheme();
  return (
    <View style={estilos.centro} accessibilityRole="progressbar" accessibilityLabel={texto}>
      <ActivityIndicator color={cores.primary} size="large" />
      <Txt suave>{texto}</Txt>
    </View>
  );
}

export function EmptyState({ icone = "file-tray-outline", titulo, texto }: { icone?: IconName; titulo: string; texto?: string }) {
  const { cores } = useTheme();
  return (
    <View style={estilos.centro}>
      <Icon name={icone} size={40} color={cores.text3} />
      <Txt variante="subtitulo" centro>{titulo}</Txt>
      {texto && <Txt suave centro>{texto}</Txt>}
    </View>
  );
}

export function ErrorState({ erro, onTentar }: { erro: unknown; onTentar?: () => void }) {
  const { cores } = useTheme();
  return (
    <View style={estilos.centro}>
      <Icon name="cloud-offline-outline" size={40} color={cores.danger} />
      <Txt variante="subtitulo" centro>Não foi possível carregar</Txt>
      <Txt suave centro>{getErrorMessage(erro)}</Txt>
      {onTentar && <Button titulo="Tentar novamente" icone="refresh" variante="contorno" onPress={onTentar} />}
    </View>
  );
}

/** Aviso em linha (erro do formulário, sessão expirada, sucesso). */
export function Alerta({ tom = "info", texto, testID }: { tom?: Tom; texto: string; testID?: string }) {
  const { cores } = useTheme();
  const { cor, fundo } = corDoTom(cores, tom);
  const icone: IconName = tom === "danger" ? "alert-circle" : tom === "ok" ? "checkmark-circle" : tom === "warn" ? "warning" : "information-circle";
  return (
    <View style={[estilos.alerta, { backgroundColor: fundo, borderColor: cor }]} accessibilityLiveRegion="polite" accessibilityRole="alert" testID={testID}>
      <Icon name={icone} size={20} color={cor} />
      <Txt style={estilos.alertaTexto} cor={cores.text1}>{texto}</Txt>
    </View>
  );
}

const estilos = StyleSheet.create({
  centro: { flex: 1, alignItems: "center", justifyContent: "center", gap: espaco.md, padding: espaco.xl },
  alerta: { flexDirection: "row", gap: espaco.sm, alignItems: "flex-start", borderWidth: 1, borderRadius: raio.md, padding: espaco.md },
  alertaTexto: { flex: 1 },
});
