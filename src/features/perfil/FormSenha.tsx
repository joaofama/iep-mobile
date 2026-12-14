import { zodResolver } from "@hookform/resolvers/zod";
import { useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, View, type TextInputInstance } from "react-native";
import { z } from "zod";

import { espaco } from "@/core/theme/tokens";
import { ApiError } from "@/core/utils/errors";
import { senhaForte } from "@/core/utils/senha";
import { Button, TextField } from "@/shared/components";
import { notify, notifyErro } from "@/shared/feedback";

import { useAlterarSenha } from "./hooks";

const esquema = z
  .object({
    senhaAtual: z.string().min(1, "Informe a senha atual."),
    novaSenha: z.string(),
    confirmacao: z.string(),
  })
  .superRefine((v, ctx) => {
    const problema = senhaForte(v.novaSenha);
    if (problema) ctx.addIssue({ code: "custom", path: ["novaSenha"], message: problema });
    else if (v.novaSenha === v.senhaAtual) ctx.addIssue({ code: "custom", path: ["novaSenha"], message: "A nova senha deve ser diferente da atual." });
    if (v.confirmacao !== v.novaSenha) ctx.addIssue({ code: "custom", path: ["confirmacao"], message: "A confirmação não confere com a nova senha." });
  });

type Dados = z.infer<typeof esquema>;

/** Alterar senha (perfil e troca obrigatória). A política espelha a da API, que revalida. */
export function FormSenha({ tituloBotao = "Alterar senha" }: { tituloBotao?: string }) {
  const alterar = useAlterarSenha();
  const novaRef = useRef<TextInputInstance>(null);
  const confRef = useRef<TextInputInstance>(null);
  const { control, handleSubmit, reset, setError, formState } = useForm<Dados>({
    resolver: zodResolver(esquema),
    defaultValues: { senhaAtual: "", novaSenha: "", confirmacao: "" },
  });

  const enviar = handleSubmit(async ({ senhaAtual, novaSenha }) => {
    try {
      await alterar.mutateAsync({ senhaAtual, novaSenha });
      reset();
      notify("Senha alterada.");
    } catch (e) {
      // erros por campo da API vão para o campo certo; o resto em alerta
      const campos = e instanceof ApiError ? e.campos : {};
      if (campos.senhaAtual || campos.novaSenha) {
        if (campos.senhaAtual) setError("senhaAtual", { message: campos.senhaAtual });
        if (campos.novaSenha) setError("novaSenha", { message: campos.novaSenha });
      } else notifyErro(e);
    }
  });

  return (
    <View style={estilos.form}>
      <Controller
        control={control}
        name="senhaAtual"
        render={({ field, fieldState }) => (
          <TextField
            label="Senha atual" obrigatorio senha value={field.value} onChangeText={field.onChange} onBlur={field.onBlur}
            erro={fieldState.error?.message} autoComplete="current-password" textContentType="password"
            returnKeyType="next" onSubmitEditing={() => novaRef.current?.focus()} submitBehavior="submit" testID="senha-atual"
          />
        )}
      />
      <Controller
        control={control}
        name="novaSenha"
        render={({ field, fieldState }) => (
          <TextField
            ref={novaRef} label="Nova senha" obrigatorio senha value={field.value} onChangeText={field.onChange} onBlur={field.onBlur}
            erro={fieldState.error?.message} dica="Mínimo de 8 caracteres." autoComplete="new-password" textContentType="newPassword"
            returnKeyType="next" onSubmitEditing={() => confRef.current?.focus()} submitBehavior="submit" testID="nova-senha"
          />
        )}
      />
      <Controller
        control={control}
        name="confirmacao"
        render={({ field, fieldState }) => (
          <TextField
            ref={confRef} label="Confirmar nova senha" obrigatorio senha value={field.value} onChangeText={field.onChange} onBlur={field.onBlur}
            erro={fieldState.error?.message} autoComplete="new-password" textContentType="newPassword"
            returnKeyType="go" onSubmitEditing={() => void enviar()} testID="confirmar-senha"
          />
        )}
      />
      <Button titulo={tituloBotao} icone="key-outline" carregando={formState.isSubmitting} onPress={() => void enviar()} bloco testID="botao-alterar-senha" />
    </View>
  );
}

const estilos = StyleSheet.create({ form: { gap: espaco.md } });
