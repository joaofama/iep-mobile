import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type TextInputInstance } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { z } from "zod";

import { PRODUTO, PRODUTO_NOME } from "@/core/config/app";
import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco, raio } from "@/core/theme/tokens";
import { getErrorMessage } from "@/core/utils/errors";
import { emailValido } from "@/core/utils/masks";
import { useAuth } from "@/features/auth/AuthProvider";
import { Alerta, Button, Card, TextField, Txt } from "@/shared/components";

const esquema = z.object({
  email: z.string().trim().min(1, "Informe o e-mail.").refine(emailValido, "E-mail inválido."),
  senha: z.string().min(1, "Informe a senha."),
});
type Dados = z.infer<typeof esquema>;

export default function LoginScreen() {
  const { entrar, expirou } = useAuth();
  const { cores } = useTheme();
  const insets = useSafeAreaInsets();
  const senhaRef = useRef<TextInputInstance>(null);
  const [erro, setErro] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<Dados>({
    resolver: zodResolver(esquema),
    defaultValues: { email: "", senha: "" },
  });

  const enviar = handleSubmit(async (dados) => {
    setErro(null);
    try {
      await entrar(dados); // e-mail normalizado no AuthProvider; os guards levam ao app
    } catch (e) {
      setErro(getErrorMessage(e));
    }
  });

  return (
    <KeyboardAvoidingView style={[estilos.raiz, { backgroundColor: cores.header }]} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView
        contentContainerStyle={[estilos.conteudo, { paddingTop: insets.top + espaco.xxl, paddingBottom: insets.bottom + espaco.xl }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={estilos.marca}>
          <View style={[estilos.selo, { borderColor: cores.onHeader }]}>
            <Txt style={estilos.seloTexto} cor={cores.onHeader}>{PRODUTO}</Txt>
          </View>
          <Txt variante="subtitulo" cor={cores.onHeader} centro>{PRODUTO_NOME}</Txt>
        </View>

        <Card style={estilos.card}>
          <Txt variante="titulo">Entrar</Txt>
          {expirou && !erro && <Alerta tom="warn" texto="Sua sessão expirou. Entre novamente." testID="aviso-expirou" />}
          {erro && <Alerta tom="danger" texto={erro} testID="erro-login" />}

          <Controller
            control={control}
            name="email"
            render={({ field, fieldState }) => (
              <TextField
                label="E-mail" obrigatorio icone="mail-outline" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur}
                erro={fieldState.error?.message} keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
                autoComplete="email" textContentType="username" returnKeyType="next"
                onSubmitEditing={() => senhaRef.current?.focus()} submitBehavior="submit" testID="login-email"
              />
            )}
          />
          <Controller
            control={control}
            name="senha"
            render={({ field, fieldState }) => (
              <TextField
                ref={senhaRef} label="Senha" obrigatorio senha icone="lock-closed-outline" value={field.value} onChangeText={field.onChange}
                onBlur={field.onBlur} erro={fieldState.error?.message} autoComplete="current-password" textContentType="password"
                returnKeyType="go" onSubmitEditing={() => void enviar()} testID="login-senha"
              />
            )}
          />
          <Button titulo="Entrar" icone="log-in-outline" carregando={formState.isSubmitting} onPress={() => void enviar()} bloco testID="login-entrar" />

          <Button titulo="Esqueci minha senha" variante="fantasma" onPress={() => router.push("/esqueci-senha")} testID="login-esqueci" />
          <Button titulo="Criar conta" variante="contorno" icone="person-add-outline" onPress={() => router.push("/registrar")} testID="login-registrar" />
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1 },
  conteudo: { flexGrow: 1, justifyContent: "center", paddingHorizontal: espaco.lg, gap: espaco.xl },
  marca: { alignItems: "center", gap: espaco.md },
  selo: { width: 84, height: 84, borderRadius: raio.lg + 4, borderWidth: 2, alignItems: "center", justifyContent: "center" },
  seloTexto: { fontSize: 28, fontWeight: "800", letterSpacing: 1 },
  card: { gap: espaco.lg },
});
