import { Stack } from "expo-router";

import { useTheme } from "@/core/theme/ThemeProvider";
import { usePermissoes } from "@/features/perfil/hooks";

/** Área logada: abas + telas empilhadas; Segurança (usuários) só para o Administrador. */
export default function AppLayout() {
  const { cores } = useTheme();
  const { canAdmin } = usePermissoes();
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: cores.header },
        headerTintColor: cores.onHeader,
        headerTitleStyle: { fontWeight: "700" },
        contentStyle: { backgroundColor: cores.bg },
        animation: "slide_from_right",
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="recurso/[uuid]" options={{ title: "Leitura" }} />
      <Stack.Screen name="recurso/editar" options={{ title: "Registro", animation: "slide_from_bottom" }} />
      <Stack.Screen name="topicos/index" options={{ title: "Tópicos" }} />
      <Stack.Screen name="topicos/[uuid]" options={{ title: "Tópico" }} />
      <Stack.Screen name="exportar" options={{ title: "Exportar para PDF" }} />
      <Stack.Screen name="perfil" options={{ title: "Meu perfil" }} />
      <Stack.Protected guard={canAdmin}>
        <Stack.Screen name="seguranca" options={{ title: "Segurança · Usuários" }} />
        <Stack.Screen name="usuario/[uuid]" options={{ title: "Usuário", animation: "slide_from_bottom" }} />
      </Stack.Protected>
    </Stack>
  );
}
