import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

import { useTheme } from "@/core/theme/ThemeProvider";

/** Poucas abas; o restante fica em "Mais". Novos módulos entram aqui no mesmo padrão. */
export default function TabsLayout() {
  const { cores } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: cores.header },
        headerTintColor: cores.onHeader,
        headerTitleStyle: { fontWeight: "700" },
        tabBarActiveTintColor: cores.primary,
        tabBarInactiveTintColor: cores.text3,
        tabBarStyle: { backgroundColor: cores.surface1, borderTopColor: cores.border },
        sceneStyle: { backgroundColor: cores.bg },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Início",
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? "home" : "home-outline"} color={typeof color === "string" ? color : undefined} size={size} />,
        }}
      />
      <Tabs.Screen
        name="mais"
        options={{
          title: "Mais",
          tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? "menu" : "menu-outline"} color={typeof color === "string" ? color : undefined} size={size} />,
        }}
      />
    </Tabs>
  );
}
