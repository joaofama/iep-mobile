import { forwardRef, useState, type ReactNode } from "react";
import { Pressable, StyleSheet, TextInput, View, type StyleProp, type TextInputInstance, type TextInputProps, type TextStyle } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { ALVO_TOQUE, espaco, fonte, raio } from "@/core/theme/tokens";

import { Icon, type IconName } from "./Icon";
import { Txt } from "./Txt";

interface FieldShellProps {
  label: string;
  obrigatorio?: boolean;
  erro?: string;
  dica?: string;
  children: ReactNode;
}

/** Moldura de campo: rótulo, conteúdo, dica e erro. */
export function FieldShell({ label, obrigatorio, erro, dica, children }: FieldShellProps) {
  const { cores } = useTheme();
  return (
    <View style={estilos.campo}>
      <Txt variante="rotulo">
        {label}
        {obrigatorio && <Txt variante="rotulo" cor={cores.danger}> *</Txt>}
      </Txt>
      {children}
      {erro ? (
        <Txt variante="legenda" cor={cores.danger} accessibilityLiveRegion="polite">{erro}</Txt>
      ) : dica ? (
        <Txt variante="legenda">{dica}</Txt>
      ) : null}
    </View>
  );
}

interface TextFieldProps extends Omit<TextInputProps, "style"> {
  label: string;
  obrigatorio?: boolean;
  erro?: string;
  dica?: string;
  icone?: IconName;
  prefixo?: string;
  /** campo de senha com botão mostrar/ocultar */
  senha?: boolean;
  /** transforma o texto digitado (ex.: máscara de telefone) */
  mascara?: (v: string) => string;
  /** estilo extra do campo (ex.: altura mínima de um texto longo) */
  inputStyle?: StyleProp<TextStyle>;
}

export const TextField = forwardRef<TextInputInstance, TextFieldProps>(function TextField(
  { label, obrigatorio, erro, dica, icone, prefixo, senha, mascara, inputStyle, onChangeText, editable = true, ...props },
  ref,
) {
  const { cores } = useTheme();
  const [visivel, setVisivel] = useState(false);
  const [foco, setFoco] = useState(false);
  const borda = erro ? cores.danger : foco ? cores.primary : cores.border;

  return (
    <FieldShell label={label} obrigatorio={obrigatorio} erro={erro} dica={dica}>
      <View style={[estilos.caixa, props.multiline && estilos.caixaMultilinha, { borderColor: borda, backgroundColor: editable ? cores.surface1 : cores.surface2 }]}>
        {icone && <Icon name={icone} size={18} color={cores.text3} />}
        {prefixo && <Txt suave>{prefixo}</Txt>}
        <TextInput
          ref={ref}
          {...props}
          editable={editable}
          accessibilityLabel={label}
          accessibilityHint={erro}
          secureTextEntry={senha && !visivel}
          placeholderTextColor={cores.text3}
          onFocus={(e) => { setFoco(true); props.onFocus?.(e); }}
          onBlur={(e) => { setFoco(false); props.onBlur?.(e); }}
          onChangeText={(v) => onChangeText?.(mascara ? mascara(v) : v)}
          style={[estilos.input, { color: cores.text1 }, inputStyle]}
        />
        {senha && (
          <Pressable
            onPress={() => setVisivel((v) => !v)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel={visivel ? "Ocultar senha" : "Mostrar senha"}
          >
            <Icon name={visivel ? "eye-off-outline" : "eye-outline"} size={20} color={cores.text3} />
          </Pressable>
        )}
      </View>
    </FieldShell>
  );
});

const estilos = StyleSheet.create({
  campo: { gap: espaco.xs },
  caixa: {
    minHeight: ALVO_TOQUE,
    borderWidth: 1.5,
    borderRadius: raio.md,
    paddingHorizontal: espaco.md,
    flexDirection: "row",
    alignItems: "center",
    gap: espaco.sm,
  },
  caixaMultilinha: { alignItems: "flex-start", paddingVertical: espaco.xs },
  input: { flex: 1, fontSize: fonte.base, paddingVertical: espaco.sm },
});
