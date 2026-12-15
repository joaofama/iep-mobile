import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { ApiError, getErrorMessage } from "@/core/utils/errors";
import { emailValido, normalizarEmail } from "@/core/utils/masks";
import { senhaForte } from "@/core/utils/senha";
import { authService } from "@/features/auth/api";
import { useAuth } from "@/features/auth/AuthProvider";
import { Alerta, Button, Card, Screen, TextField, Txt } from "@/shared/components";

const esquema = z
  .object({
    nome: z.string().trim().min(2, "Informe o nome (mínimo de 2 caracteres).").max(100),
    email: z.string().trim().min(1, "Informe o e-mail.").refine(emailValido, "E-mail inválido."),
    senha: z.string(),
    confirmacao: z.string(),
  })
  .superRefine((v, ctx) => {
    const p = senhaForte(v.senha);
    if (p) ctx.addIssue({ code: "custom", path: ["senha"], message: p });
    if (v.confirmacao !== v.senha) ctx.addIssue({ code: "custom", path: ["confirmacao"], message: "As senhas não conferem." });
  });
type Dados = z.infer<typeof esquema>;

/** Criar conta (autocadastro): entra como Visitante e já fica logado. */
export default function RegistrarScreen() {
  const { entrar } = useAuth();
  const [erro, setErro] = useState<string | null>(null);
  const { control, handleSubmit, setError, formState } = useForm<Dados>({
    resolver: zodResolver(esquema),
    defaultValues: { nome: "", email: "", senha: "", confirmacao: "" },
  });

  const enviar = handleSubmit(async ({ nome, email, senha }) => {
    setErro(null);
    try {
      await authService.registrar({ nome: nome.trim(), email: normalizarEmail(email), senha });
      await entrar({ email, senha }); // os guards levam ao app
    } catch (e) {
      const campos = e instanceof ApiError ? e.campos : {};
      if (campos.email) setError("email", { message: campos.email });
      else if (campos.nome) setError("nome", { message: campos.nome });
      else if (campos.senha) setError("senha", { message: campos.senha });
      else setErro(getErrorMessage(e));
    }
  });

  return (
    <Screen>
      <Card>
        <Txt suave>Crie sua conta para consultar o acervo. Um administrador pode depois liberar a inclusão de registros.</Txt>
        {erro && <Alerta tom="danger" texto={erro} />}
        <Controller control={control} name="nome" render={({ field, fieldState }) => (
          <TextField label="Nome" obrigatorio value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} erro={fieldState.error?.message} autoComplete="name" textContentType="name" />
        )} />
        <Controller control={control} name="email" render={({ field, fieldState }) => (
          <TextField label="E-mail" obrigatorio value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} erro={fieldState.error?.message}
            keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" />
        )} />
        <Controller control={control} name="senha" render={({ field, fieldState }) => (
          <TextField label="Senha" obrigatorio senha value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} erro={fieldState.error?.message}
            dica="Mínimo de 8 caracteres." autoComplete="new-password" textContentType="newPassword" />
        )} />
        <Controller control={control} name="confirmacao" render={({ field, fieldState }) => (
          <TextField label="Confirmar senha" obrigatorio senha value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} erro={fieldState.error?.message}
            autoComplete="new-password" textContentType="newPassword" returnKeyType="go" onSubmitEditing={() => void enviar()} />
        )} />
        <Button titulo="Criar conta" icone="person-add-outline" carregando={formState.isSubmitting} onPress={() => void enviar()} bloco testID="registrar-enviar" />
        <Button titulo="Já tenho conta" variante="fantasma" onPress={() => router.back()} />
      </Card>
    </Screen>
  );
}
