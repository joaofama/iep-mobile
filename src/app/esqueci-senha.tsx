import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { getErrorMessage } from "@/core/utils/errors";
import { emailValido, normalizarEmail } from "@/core/utils/masks";
import { authService } from "@/features/auth/api";
import { Alerta, Button, Card, Screen, TextField, Txt } from "@/shared/components";

const esquema = z.object({
  email: z.string().trim().min(1, "Informe o e-mail.").refine(emailValido, "E-mail inválido."),
});
type Dados = z.infer<typeof esquema>;

/** Pede uma senha temporária por e-mail. A resposta é sempre neutra: não revela se a conta existe. */
export default function EsqueciSenhaScreen() {
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<Dados>({ resolver: zodResolver(esquema), defaultValues: { email: "" } });

  const enviar = handleSubmit(async ({ email }) => {
    setErro(null);
    try {
      await authService.recuperarSenha(normalizarEmail(email));
      setEnviado(true);
    } catch (e) {
      setErro(getErrorMessage(e));
    }
  });

  return (
    <Screen>
      <Card>
        <Txt suave>Informe o e-mail da sua conta. Enviaremos uma senha temporária para você entrar e definir uma nova.</Txt>
        {enviado ? (
          <>
            <Alerta tom="ok" texto="Se o e-mail estiver cadastrado, você receberá uma senha temporária em instantes." testID="recuperar-ok" />
            <Button titulo="Voltar ao login" icone="arrow-back" onPress={() => router.back()} bloco />
          </>
        ) : (
          <>
            {erro && <Alerta tom="danger" texto={erro} />}
            <Controller
              control={control}
              name="email"
              render={({ field, fieldState }) => (
                <TextField
                  label="E-mail" obrigatorio icone="mail-outline" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur}
                  erro={fieldState.error?.message} keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
                  autoComplete="email" textContentType="username" returnKeyType="send" onSubmitEditing={() => void enviar()} testID="recuperar-email"
                />
              )}
            />
            <Button titulo="Enviar" icone="send-outline" carregando={formState.isSubmitting} onPress={() => void enviar()} bloco testID="recuperar-enviar" />
          </>
        )}
      </Card>
    </Screen>
  );
}
