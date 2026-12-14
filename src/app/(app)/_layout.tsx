import { Stack } from "expo-router";

import { useTheme } from "@/core/theme/ThemeProvider";
import { usePermissoes } from "@/features/perfil/hooks";

/** Área logada: abas + telas empilhadas; rotas de administração só para o Administrador. */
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
      <Stack.Screen name="perfil" options={{ title: "Meu perfil" }} />
      <Stack.Protected guard={canAdmin}>
        <Stack.Screen name="seguranca" options={{ title: "Segurança" }} />
      </Stack.Protected>
    </Stack>
  );
}
