import type { TextProps } from "react-native";
import { Text } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { Txt } from "@/shared/components";

import { partesDestacadas } from "./regras";

/** Texto com os termos da busca destacados (como o <mark> do site). */
export function Destaque({ texto, q, ...props }: { texto: string; q: string } & Omit<React.ComponentProps<typeof Txt>, "children"> & TextProps) {
  const { cores } = useTheme();
  const partes = partesDestacadas(texto, q);
  return (
    <Txt {...props}>
      {partes.map((p, i) =>
        p.destaque ? (
          <Text key={i} style={{ backgroundColor: cores.warnBg, color: cores.text1, fontWeight: "700" }}>{p.texto}</Text>
        ) : (
          p.texto
        ),
      )}
    </Txt>
  );
}
