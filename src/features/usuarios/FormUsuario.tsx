import { router, Stack, usePreventRemove } from "expo-router";
import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { espaco } from "@/core/theme/tokens";
import { ApiError } from "@/core/utils/errors";
import { fmtCelular, fmtDataHora } from "@/core/utils/texto";
import { useAuth } from "@/features/auth/AuthProvider";
import { PERFIS, type Perfil } from "@/models/Auth";
import { Button, EmptyState, ErrorState, Loading, Screen, Section, Segmented, SwitchRow, TextField, Txt } from "@/shared/components";
import { confirmar, notify, notifyErro } from "@/shared/feedback";

import { useExcluirUsuario, useSalvarUsuario, useUsuarios } from "./hooks";
import { motivoParaNaoExcluir, PERFIL_DESC, validarUsuario, type DadosUsuarioForm } from "./regras";

type Erros = Partial<Record<keyof DadosUsuarioForm, string>>;

/** Criar/editar usuário (uuid = "novo" para criar), com as proteções do site. */
export function FormUsuario({ uuid }: { uuid: string }) {
  const q = useUsuarios();
  if (q.isPending) return <Loading />;
  if (q.isError) return <ErrorState erro={q.error} onTentar={() => void q.refetch()} />;
  const edicao = uuid !== "novo";
  const user = edicao ? q.data.find((u) => u.uuid === uuid) : undefined;
  if (edicao && !user) return <EmptyState icone="person-outline" titulo="Usuário não encontrado" />;
  return <Conteudo key={uuid} uuid={edicao ? uuid : undefined} />;
}

function Conteudo({ uuid }: { uuid?: string }) {
  const { sessao } = useAuth();
  const todos = useUsuarios().data ?? [];
  const salvarM = useSalvarUsuario();
  const excluirM = useExcluirUsuario();
  const user = uuid ? todos.find((u) => u.uuid === uuid) : undefined;
  const edicao = !!user;
  const eu = edicao && user.uuid === sessao?.uuid;

  const [nome, setNome] = useState(user?.nome ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [congregacao, setCongregacao] = useState(user?.congregacao ?? "");
  const [celular, setCelular] = useState(fmtCelular(user?.celular));
  const [perfil, setPerfil] = useState<Perfil>(user?.perfil ?? "Visitante");
  const [ativo, setAtivo] = useState(user?.ativo ?? true);
  const [senha, setSenha] = useState("");
  const [senha2, setSenha2] = useState("");
  const [obs, setObs] = useState(user?.observacoes ?? "");
  const [erros, setErros] = useState<Erros>({});
  const [salvando, setSalvando] = useState(false);
  const [liberado, setLiberado] = useState(false);
  const snapshot = JSON.stringify([nome, email, congregacao, celular, perfil, ativo, senha, senha2, obs]);
  const [inicial] = useState(snapshot);

  usePreventRemove(snapshot !== inicial && !liberado && !salvando, ({ repeat }) => {
    void confirmar("Descartar alterações?", "Você tem alterações que ainda não foram salvas.", "Descartar", true).then((ok) => {
      if (ok) { setLiberado(true); repeat(); }
    });
  });

  const limpa = (...c: (keyof DadosUsuarioForm)[]) => setErros((e) => { const n = { ...e }; c.forEach((k) => delete n[k]); return n; });

  const salvar = async () => {
    const e = validarUsuario({ nome, email, celular, senha, senha2 }, edicao, todos, user?.uuid);
    setErros(e);
    if (Object.values(e).some(Boolean)) return;
    setSalvando(true);
    try {
      await salvarM.mutateAsync({
        uuid: user?.uuid,
        dados: {
          nome: nome.trim(), email: email.trim().toLowerCase(), perfil, ativo,
          congregacao: congregacao.trim() || null, celular: celular.replace(/\D/g, "") || null, observacoes: obs.trim() || null,
          ...(edicao ? { novaSenha: senha || null } : { senha }),
        },
      });
      setLiberado(true);
      router.back();
      notify(edicao ? (senha ? "Usuário salvo e senha redefinida" : "Usuário salvo") : "Usuário criado");
    } catch (err) {
      const c = err instanceof ApiError ? err.campos : {};
      const doServidor: Erros = { nome: c.nome, email: c.email, celular: c.celular, senha: c.senha ?? c.novaSenha };
      if (Object.values(doServidor).some(Boolean)) setErros(doServidor);
      notifyErro(err, "Não foi possível salvar o usuário");
    } finally {
      setSalvando(false);
    }
  };

  const excluir = async () => {
    if (!user) return;
    const motivo = motivoParaNaoExcluir(user, sessao?.uuid, todos);
    if (motivo) { notify(motivo); return; }
    const extra = user.ativo ? "\n\nSe for algo temporário, prefira desmarcar “Usuário ativo”." : "";
    if (!(await confirmar("Excluir usuário?", `${user.nome || user.email} perderá o acesso ao IEP. Esta ação não pode ser desfeita.${extra}`, "Excluir", true))) return;
    try {
      await excluirM.mutateAsync(user);
      setLiberado(true);
      router.back();
      notify("Usuário excluído");
    } catch (e) {
      notifyErro(e);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: edicao ? "Editar usuário" : "Novo usuário" }} />
      <Screen rodape={<Button titulo={edicao ? "Salvar alterações" : "Criar usuário"} icone="checkmark" carregando={salvando} onPress={() => void salvar()} bloco testID="usuario-salvar" />}>
        <Section titulo="Dados">
          <TextField label="Nome" obrigatorio value={nome} maxLength={100} erro={erros.nome} onChangeText={(v) => { setNome(v); limpa("nome"); }} />
          <TextField label="E-mail" obrigatorio value={email} maxLength={254} keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
            erro={erros.email} onChangeText={(v) => { setEmail(v); limpa("email"); }} />
          <TextField label="Congregação (opcional)" value={congregacao} maxLength={100} onChangeText={setCongregacao} />
          <TextField label="Celular (opcional)" value={celular} keyboardType="phone-pad" maxLength={15} placeholder="(11) 98765-4321"
            mascara={fmtCelular} erro={erros.celular} onChangeText={(v) => { setCelular(v); limpa("celular"); }} />
        </Section>
        <Section titulo="Acesso">
          <Segmented rotulo="Perfil" valor={perfil} onChange={(p) => !eu && setPerfil(p)} opcoes={PERFIS.map((p) => ({ valor: p, rotulo: p }))} />
          <Txt variante="legenda">{eu ? "Você não pode alterar o seu próprio perfil." : PERFIL_DESC[perfil].desc}</Txt>
          <SwitchRow titulo="Usuário ativo" valor={ativo} onChange={setAtivo} desabilitado={eu}
            descricao={eu ? "Você não pode desativar a si mesmo." : "Usuários inativos não conseguem entrar."} />
        </Section>
        <Section titulo={edicao ? "Redefinir senha" : "Senha"} descricao={edicao ? "Deixe em branco para manter a atual." : "Mínimo de 8 caracteres."}>
          <TextField label={edicao ? "Nova senha" : "Senha"} obrigatorio={!edicao} senha value={senha} autoComplete="new-password"
            erro={erros.senha} onChangeText={(v) => { setSenha(v); limpa("senha", "senha2"); }} />
          <TextField label="Confirmar senha" senha value={senha2} autoComplete="new-password" erro={erros.senha2}
            onChangeText={(v) => { setSenha2(v); limpa("senha2"); }} />
        </Section>
        <Section titulo="Observações">
          <TextField label="Observações (opcional)" value={obs} maxLength={1000} multiline textAlignVertical="top" onChangeText={setObs} inputStyle={estilos.obs} />
        </Section>
        {user && (
          <View style={estilos.meta}>
            <Txt variante="legenda" centro>
              Criado em {fmtDataHora(user.dataCriacao)} · {user.ultimoAcesso ? `Último acesso em ${fmtDataHora(user.ultimoAcesso)}` : "Nunca acessou"}
            </Txt>
            {!eu && <Button titulo="Excluir usuário" icone="trash-outline" variante="perigo" onPress={() => void excluir()} />}
          </View>
        )}
      </Screen>
    </>
  );
}

const estilos = StyleSheet.create({
  obs: { minHeight: 96 },
  meta: { gap: espaco.md },
});
