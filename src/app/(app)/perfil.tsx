import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { StyleSheet, View } from "react-native";
import { z } from "zod";

import { espaco } from "@/core/theme/tokens";
import { ApiError } from "@/core/utils/errors";
import { emailValido } from "@/core/utils/masks";
import { fmtCelular, fmtData } from "@/core/utils/texto";
import { useAuth } from "@/features/auth/AuthProvider";
import { FormSenha } from "@/features/perfil/FormSenha";
import { FotoPerfil } from "@/features/perfil/FotoPerfil";
import { useAtualizarPerfil, usePerfil } from "@/features/perfil/hooks";
import { Badge, Button, Card, ErrorState, Loading, Screen, Section, TextField, Txt } from "@/shared/components";
import { confirmar, notify, notifyErro } from "@/shared/feedback";

const esquema = z.object({
  nome: z.string().trim().min(2, "Informe o nome (mínimo de 2 caracteres).").max(100, "Máximo de 100 caracteres."),
  email: z.string().trim().min(1, "Informe o e-mail.").refine(emailValido, "E-mail inválido."),
});
type Dados = z.infer<typeof esquema>;

export default function PerfilScreen() {
  const perfil = usePerfil();
  const atualizar = useAtualizarPerfil();
  const { sair } = useAuth();
  const { control, handleSubmit, reset, setError, formState } = useForm<Dados>({
    resolver: zodResolver(esquema),
    defaultValues: { nome: "", email: "" },
  });

  useEffect(() => {
    if (perfil.data) reset({ nome: perfil.data.nome, email: perfil.data.email });
  }, [perfil.data, reset]);

  const salvar = handleSubmit(async (dados) => {
    try {
      await atualizar.mutateAsync({ nome: dados.nome.trim(), email: dados.email.trim().toLowerCase() });
      notify("Dados atualizados.");
    } catch (e) {
      const campos = e instanceof ApiError ? e.campos : {};
      if (campos.nome || campos.email) {
        if (campos.nome) setError("nome", { message: campos.nome });
        if (campos.email) setError("email", { message: campos.email });
      } else notifyErro(e);
    }
  });

  const pedirSaida = async () => {
    if (await confirmar("Sair", "Deseja sair da sua conta neste aparelho?", "Sair", true)) await sair();
  };

  if (perfil.isPending) return <Loading />;
  if (perfil.isError) return <ErrorState erro={perfil.error} onTentar={() => void perfil.refetch()} />;
  const u = perfil.data;

  return (
    <Screen onRefresh={() => void perfil.refetch()} atualizando={perfil.isRefetching}>
      <Card style={estilos.topo}>
        <FotoPerfil nome={u.nome} fotoUrl={u.fotoPerfilUrl} />
        <View style={estilos.id}>
          <Txt variante="subtitulo" centro>{u.nome}</Txt>
          <Txt suave centro>{u.email}</Txt>
          <Badge texto={u.perfil} tom="info" />
        </View>
        {(!!u.congregacao || !!u.celular || !!u.dataCriacao) && (
          <View style={estilos.info}>
            {!!u.congregacao && <Linha rotulo="Congregação" valor={u.congregacao} />}
            {!!u.celular && <Linha rotulo="Celular" valor={fmtCelular(u.celular)} />}
            {!!u.dataCriacao && <Linha rotulo="Cadastro" valor={fmtData(u.dataCriacao)} />}
          </View>
        )}
      </Card>

      <Section titulo="Dados pessoais">
        <Controller
          control={control}
          name="nome"
          render={({ field, fieldState }) => (
            <TextField label="Nome" obrigatorio value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} erro={fieldState.error?.message} autoComplete="name" textContentType="name" testID="perfil-nome" />
          )}
        />
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <TextField
              label="E-mail" obrigatorio value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} erro={fieldState.error?.message}
              keyboardType="email-address" autoCapitalize="none" autoCorrect={false} autoComplete="email" textContentType="emailAddress" testID="perfil-email"
            />
          )}
        />
        <Button titulo="Salvar dados" icone="save-outline" carregando={formState.isSubmitting} desabilitado={!formState.isDirty} onPress={() => void salvar()} bloco testID="perfil-salvar" />
      </Section>

      <Section titulo="Alterar senha">
        <FormSenha />
      </Section>

      <Button titulo="Sair" icone="log-out-outline" variante="perigo" onPress={() => void pedirSaida()} bloco testID="perfil-sair" />
    </Screen>
  );
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <View style={estilos.linha}>
      <Txt suave>{rotulo}</Txt>
      <Txt variante="rotulo">{valor}</Txt>
    </View>
  );
}

const estilos = StyleSheet.create({
  topo: { alignItems: "center", gap: espaco.md },
  id: { alignItems: "center", gap: espaco.xs },
  info: { alignSelf: "stretch", gap: espaco.xs },
  linha: { flexDirection: "row", justifyContent: "space-between", gap: espaco.md },
});
