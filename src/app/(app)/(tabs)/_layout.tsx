import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import type { ColorValue } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";

type Nome = ComponentProps<typeof Ionicons>["name"];

/** Abas: as mesmas do celular no site (Início, os três tipos e "Mais"). */
export default function TabsLayout() {
  const { cores } = useTheme();
  const icone = (cheio: Nome, contorno: Nome) =>
    function TabIcon({ color, size, focused }: { color: ColorValue; size: number; focused: boolean }) {
      return <Ionicons name={focused ? cheio : contorno} color={typeof color === "string" ? color : undefined} size={size} />;
    };
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: cores.header },
        headerTintColor: cores.onHeader,
        headerTitleStyle: { fontWeight: "700" },
        tabBarActiveTintColor: cores.primary,
        tabBarInactiveTintColor: cores.text3,
        tabBarStyle: { backgroundColor: cores.surface1, borderTopColor: cores.border },
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        sceneStyle: { backgroundColor: cores.bg },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Início", headerTitle: "IEP", tabBarIcon: icone("home", "home-outline") }} />
      <Tabs.Screen name="ilustracoes" options={{ title: "Ilustrações", tabBarActiveTintColor: cores.ilustracao, tabBarIcon: icone("bulb", "bulb-outline") }} />
      <Tabs.Screen name="experiencias" options={{ title: "Experiências", tabBarActiveTintColor: cores.experiencia, tabBarIcon: icone("star", "star-outline") }} />
      <Tabs.Screen name="pensamentos" options={{ title: "Pensamentos", tabBarActiveTintColor: cores.pensamento, tabBarIcon: icone("chatbox-ellipses", "chatbox-ellipses-outline") }} />
      <Tabs.Screen name="mais" options={{ title: "Mais", tabBarIcon: icone("menu", "menu-outline") }} />
    </Tabs>
  );
}
