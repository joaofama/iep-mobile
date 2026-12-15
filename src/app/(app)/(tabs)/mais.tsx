import Constants from "expo-constants";
import { router, type Href } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { ALVO_TOQUE, espaco } from "@/core/theme/tokens";
import { useAuth } from "@/features/auth/AuthProvider";
import { usePermissoes } from "@/features/perfil/hooks";
import { Avatar, Card, Icon, Screen, Txt, type IconName } from "@/shared/components";
import { confirmar } from "@/shared/feedback";

interface Item {
  icone: IconName;
  titulo: string;
  destino?: Href;
  acao?: () => void;
  perigo?: boolean;
}

/** Menu: perfil, módulos secundários (por permissão) e sair. */
export default function MaisScreen() {
  const { cores } = useTheme();
  const { sessao, sair } = useAuth();
  const { canAdmin, perfilLabel } = usePermissoes();

  const pedirSaida = async () => {
    if (await confirmar("Sair", "Deseja sair da sua conta neste aparelho?", "Sair", true)) await sair();
  };

  const itens: Item[] = [
    { icone: "pricetags-outline", titulo: "Tópicos", destino: "/topicos" },
    { icone: "document-text-outline", titulo: "Exportar para PDF", destino: "/exportar" },
    { icone: "person-circle-outline", titulo: "Meu perfil", destino: "/perfil" },
    ...(canAdmin ? [{ icone: "shield-checkmark-outline", titulo: "Segurança · Usuários", destino: "/seguranca" } satisfies Item] : []),
    { icone: "log-out-outline", titulo: "Sair", acao: () => void pedirSaida(), perigo: true },
  ];

  return (
    <Screen>
      <Card style={estilos.usuario}>
        <Avatar nome={sessao?.nome ?? ""} />
        <View style={estilos.flex}>
          <Txt variante="subtitulo">{sessao?.nome}</Txt>
          <Txt suave>{perfilLabel} · {sessao?.email}</Txt>
        </View>
      </Card>

      <Card style={estilos.lista}>
        {itens.map((it, i) => (
          <Pressable
            key={it.titulo}
            onPress={() => (it.destino ? router.push(it.destino) : it.acao?.())}
            accessibilityRole="button"
            accessibilityLabel={it.titulo}
            android_ripple={{ color: cores.surface3 }}
            style={[estilos.item, i > 0 && { borderTopColor: cores.border, borderTopWidth: StyleSheet.hairlineWidth }]}
          >
            <Icon name={it.icone} size={22} color={it.perigo ? cores.danger : cores.primary} />
            <Txt style={estilos.flex} cor={it.perigo ? cores.danger : undefined}>{it.titulo}</Txt>
            {it.destino && <Icon name="chevron-forward" size={18} color={cores.text3} />}
          </Pressable>
        ))}
      </Card>

      <Txt variante="legenda" centro>“Não simplesmente fale da verdade — ilustre-a.”</Txt>
      <Txt variante="legenda" centro>Versão {Constants.expoConfig?.version ?? "—"}</Txt>
    </Screen>
  );
}

const estilos = StyleSheet.create({
  usuario: { flexDirection: "row", alignItems: "center", gap: espaco.md },
  lista: { padding: 0, gap: 0, overflow: "hidden" },
  item: { minHeight: ALVO_TOQUE + 8, flexDirection: "row", alignItems: "center", gap: espaco.md, paddingHorizontal: espaco.lg },
  flex: { flex: 1 },
});
