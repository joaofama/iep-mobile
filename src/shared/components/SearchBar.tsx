import { Pressable, StyleSheet, TextInput, View } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { ALVO_TOQUE, espaco, fonte, raio } from "@/core/theme/tokens";

import { Icon } from "./Icon";

interface SearchBarProps {
  valor: string;
  onChange: (v: string) => void;
  placeholder?: string;
}

/** Campo de busca com limpar; use com useDebounce para não chamar a API a cada tecla. */
export function SearchBar({ valor, onChange, placeholder = "Buscar…" }: SearchBarProps) {
  const { cores } = useTheme();
  return (
    <View style={[estilos.caixa, { backgroundColor: cores.surface1, borderColor: cores.border }]}>
      <Icon name="search" size={18} color={cores.text3} />
      <TextInput
        value={valor}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={cores.text3}
        returnKeyType="search"
        autoCorrect={false}
        accessibilityLabel={placeholder}
        style={[estilos.input, { color: cores.text1 }]}
      />
      {!!valor && (
        <Pressable onPress={() => onChange("")} hitSlop={12} accessibilityRole="button" accessibilityLabel="Limpar busca">
          <Icon name="close-circle" size={18} color={cores.text3} />
        </Pressable>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  caixa: { minHeight: ALVO_TOQUE, flexDirection: "row", alignItems: "center", gap: espaco.sm, borderWidth: 1, borderRadius: raio.pill, paddingHorizontal: espaco.md },
  input: { flex: 1, fontSize: fonte.base },
});
