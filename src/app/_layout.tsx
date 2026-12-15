import { QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { queryClient } from "@/core/query/queryClient";
import { ThemeProvider, useTheme } from "@/core/theme/ThemeProvider";
import { AuthProvider, useAuth } from "@/features/auth/AuthProvider";
import { SnackbarProvider } from "@/shared/Snackbar";

// mantém a splash até a sessão gravada ser lida (evita "piscar" o login)
void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <SnackbarProvider>
              <Navegacao />
            </SnackbarProvider>
          </AuthProvider>
        </QueryClientProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

/** Navegação protegida por guards declarativos: sem redirects manuais. */
function Navegacao() {
  const { carregando, sessao } = useAuth();
  const { cores } = useTheme();

  useEffect(() => {
    void SystemUI.setBackgroundColorAsync(cores.bg);
  }, [cores.bg]);

  useEffect(() => {
    if (!carregando) void SplashScreen.hideAsync();
  }, [carregando]);

  if (carregando) return null;

  const logado = !!sessao;
  const trocarSenha = !!sessao?.trocarSenha;

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: cores.header },
          headerTintColor: cores.onHeader,
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: cores.bg },
          animation: "slide_from_right",
        }}
      >
        <Stack.Protected guard={!logado}>
          <Stack.Screen name="login" options={{ headerShown: false }} />
          <Stack.Screen name="esqueci-senha" options={{ title: "Esqueci minha senha" }} />
          <Stack.Screen name="registrar" options={{ title: "Criar conta" }} />
        </Stack.Protected>

        <Stack.Protected guard={logado && trocarSenha}>
          <Stack.Screen name="trocar-senha" options={{ title: "Defina sua senha", headerBackVisible: false, gestureEnabled: false }} />
        </Stack.Protected>

        <Stack.Protected guard={logado && !trocarSenha}>
          <Stack.Screen name="(app)" options={{ headerShown: false }} />
        </Stack.Protected>
      </Stack>
    </>
  );
}
