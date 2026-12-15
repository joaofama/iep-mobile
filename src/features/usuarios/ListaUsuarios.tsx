import { router } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, View } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco, raio } from "@/core/theme/tokens";
import { comparar, fmtCelular, fmtRelativo, fold, plural, termos } from "@/core/utils/texto";
import { useAuth } from "@/features/auth/AuthProvider";
import { PERFIS } from "@/models/Auth";
import type { UsuarioGestao } from "@/models/Usuario";
import { Avatar, Badge, Card, EmptyState, ErrorState, Fab, Loading, SearchBar, SelectField, Txt } from "@/shared/components";

import { useUsuarios } from "./hooks";
import { PERFIL_DESC } from "./regras";

/** Segurança › Usuários: quem pode acessar o IEP e o que cada pessoa pode fazer. */
export function ListaUsuarios() {
  const { cores } = useTheme();
  const { sessao } = useAuth();
  const q = useUsuarios();
  const [texto, setTexto] = useState("");
  const [perfil, setPerfil] = useState("");
  const [status, setStatus] = useState("");
  const usuarios = useMemo(() => q.data ?? [], [q.data]);

  const lista = useMemo(
    () => usuarios
      .filter((u) => (!perfil || u.perfil === perfil) && (!status || String(+u.ativo) === status)
        && termos(texto).every((t) => fold([u.nome, u.email, u.congregacao].join(" ")).includes(t)))
      .sort((a, b) => +b.ativo - +a.ativo || comparar(a.nome || a.email, b.nome || b.email)),
    [usuarios, perfil, status, texto],
  );

  if (q.isPending) return <Loading texto="Carregando usuários…" />;
  if (q.isError) return <ErrorState erro={q.error} onTentar={() => void q.refetch()} />;

  const stats: [string, number][] = [
    ["Total", usuarios.length],
    ["Ativos", usuarios.filter((u) => u.ativo).length],
    ...PERFIS.map((p) => [PERFIL_DESC[p].plural, usuarios.filter((u) => u.perfil === p).length] as [string, number]),
  ];
  const abrir = (u?: UsuarioGestao) => router.push({ pathname: "/usuario/[uuid]", params: { uuid: u?.uuid ?? "novo" } });

  return (
    <View style={estilos.raiz}>
      <FlatList
        data={lista}
        keyExtractor={(u) => u.uuid}
        ListHeaderComponent={
          <View style={estilos.cabecalho}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.stats}>
              {stats.map(([l, n]) => (
                <Card key={l} style={estilos.stat}><Txt variante="titulo">{n}</Txt><Txt variante="legenda">{l}</Txt></Card>
              ))}
            </ScrollView>
            <SearchBar valor={texto} onChange={setTexto} placeholder="Buscar por nome, e-mail ou congregação…" />
            <View style={estilos.filtros}>
              <View style={estilos.flex}>
                <SelectField compacto label="Perfil" valor={perfil} onChange={setPerfil}
                  opcoes={[{ valor: "", rotulo: "Todos os perfis" }, ...PERFIS.map((p) => ({ valor: p, rotulo: p }))]} />
              </View>
              <View style={estilos.flex}>
                <SelectField compacto label="Situação" valor={status} onChange={setStatus}
                  opcoes={[{ valor: "", rotulo: "Ativos e inativos" }, { valor: "1", rotulo: "Somente ativos" }, { valor: "0", rotulo: "Somente inativos" }]} />
              </View>
            </View>
            {lista.length > 0 && <Txt variante="legenda">{plural(lista.length, "usuário", "usuários")}</Txt>}
          </View>
        }
        renderItem={({ item: u }) => (
          <Pressable
            onPress={() => abrir(u)}
            accessibilityRole="button"
            accessibilityLabel={`${u.nome || u.email}, ${u.perfil}, ${u.ativo ? "ativo" : "inativo"}`}
            android_ripple={{ color: cores.surface3 }}
            style={[estilos.card, { backgroundColor: cores.surface1, borderColor: cores.border, opacity: u.ativo ? 1 : 0.6 }]}
          >
            <Avatar nome={u.nome || u.email} tamanho={44} />
            <View style={estilos.flex}>
              <Txt variante="rotulo" numberOfLines={1}>{u.nome || u.email}{u.uuid === sessao?.uuid ? "  (você)" : ""}</Txt>
              <Txt variante="legenda" numberOfLines={1}>{[u.nome ? u.email : null, fmtCelular(u.celular) || null].filter(Boolean).join(" · ")}</Txt>
              {!!u.congregacao && <Txt variante="legenda" numberOfLines={1}>{u.congregacao}</Txt>}
              <View style={estilos.selos}>
                <Badge texto={u.perfil} tom={u.perfil === "Administrador" ? "info" : u.perfil === "Editor" ? "warn" : "neutral"} />
                <Badge texto={u.ativo ? "Ativo" : "Inativo"} tom={u.ativo ? "ok" : "danger"} />
                <Txt variante="legenda">{u.ultimoAcesso ? fmtRelativo(u.ultimoAcesso) : "Nunca acessou"}</Txt>
              </View>
            </View>
          </Pressable>
        )}
        ListEmptyComponent={<EmptyState icone="people-outline" titulo="Nenhum usuário encontrado" texto="Ajuste a busca ou os filtros." />}
        ItemSeparatorComponent={() => <View style={{ height: espaco.sm }} />}
        refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => void q.refetch()} colors={[cores.primary]} tintColor={cores.primary} />}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={estilos.conteudo}
      />
      <Fab rotulo="Novo usuário" icone="person-add" onPress={() => abrir()} />
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1 },
  conteudo: { padding: espaco.lg, paddingBottom: 96, flexGrow: 1 },
  cabecalho: { gap: espaco.md, marginBottom: espaco.md },
  stats: { gap: espaco.sm },
  stat: { minWidth: 96, padding: espaco.md, gap: 0, borderRadius: raio.md },
  filtros: { flexDirection: "row", gap: espaco.sm },
  card: { flexDirection: "row", gap: espaco.md, borderWidth: 1, borderRadius: raio.md, padding: espaco.lg },
  selos: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: espaco.sm, marginTop: espaco.xs },
  flex: { flex: 1 },
});
