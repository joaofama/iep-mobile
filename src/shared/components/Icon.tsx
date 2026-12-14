import { Ionicons } from "@expo/vector-icons";
import type { ComponentProps } from "react";

import { useTheme } from "@/core/theme/ThemeProvider";

export type IconName = ComponentProps<typeof Ionicons>["name"];

interface IconProps {
  name: IconName;
  size?: number;
  color?: string;
}

/** Ícone (Ionicons) com a cor de texto do tema por padrão. Decorativo para leitores de tela. */
export function Icon({ name, size = 20, color }: IconProps) {
  const { cores } = useTheme();
  return <Ionicons name={name} size={size} color={color ?? cores.text2} accessibilityElementsHidden importantForAccessibility="no" />;
}
