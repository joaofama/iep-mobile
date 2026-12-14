import { StyleSheet, View } from "react-native";

import { espaco } from "@/core/theme/tokens";
import { useAuth } from "@/features/auth/AuthProvider";
import { usePermissoes } from "@/features/perfil/hooks";
import { Badge, Card, EmptyState, Screen, Txt } from "@/shared/components";

/** Início (placeholder): os módulos de negócio entram aqui. */
export default function InicioScreen() {
  const { sessao } = useAuth();
  const { perfilLabel, canWrite } = usePermissoes();
  const primeiroNome = sessao?.nome.split(" ")[0] ?? "";

  return (
    <Screen>
      <Card>
        <View style={estilos.linha}>
          <Txt variante="titulo">Olá, {primeiroNome}!</Txt>
          <Badge texto={perfilLabel} tom={canWrite ? "info" : "neutral"} />
        </View>
        <Txt suave>Bem-vindo ao IEP no celular.</Txt>
      </Card>
      <EmptyState
        icone="construct-outline"
        titulo="Em breve"
        texto="Ilustrações, experiências, pensamentos e tópicos chegam aqui nos próximos módulos."
      />
    </Screen>
  );
}

const estilos = StyleSheet.create({ linha: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: espaco.sm } });
