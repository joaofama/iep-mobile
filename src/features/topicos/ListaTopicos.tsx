import { router } from "expo-router";
import { useMemo, useState } from "react";
import { ActionSheetIOS, Alert, FlatList, Platform, Pressable, RefreshControl, StyleSheet, View } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco, raio } from "@/core/theme/tokens";
import { comparar, fold, plural } from "@/core/utils/texto";
import { EstadoAcervo } from "@/features/acervo/EstadoAcervo";
import { useAcervo } from "@/features/acervo/hooks";
import { corDoTipo, TIPO } from "@/features/acervo/tipos";
import { usePermissoes } from "@/features/perfil/hooks";
import { TIPOS } from "@/models/Recurso";
import type { Topico } from "@/models/Topico";
import { Button, EmptyState, Fab, Icon, SearchBar, SelectField, Txt } from "@/shared/components";

import { DialogosTopico } from "./Dialogos";
import { useAcoesTopico } from "./useAcoesTopico";

type Ordem = "az" | "n";

/** Tópicos: contagem por tipo, filtro, ordenação e (Administrador) criar/renomear/excluir. */
export function ListaTopicos() {
  return <EstadoAcervo>{() => <Conteudo />}</EstadoAcervo>;
}

function Conteudo() {
  const { cores } = useTheme();
  const acervo = useAcervo();
  const { podeGerenciarTopicos } = usePermissoes();
  const acoes = useAcoesTopico();
  const [texto, setTexto] = useState("");
  const [ordem, setOrdem] = useState<Ordem>("az");

  const lista = useMemo(() => {
    const l = acervo.topicos
      .filter((t) => fold(t.nome).includes(fold(texto).trim()))
      .map((t) => ({ t, c: TIPOS.map((k) => acervo.contar((r) => r.topicoUuid === t.uuid && r.tipo === k)) }));
    const soma = (c: number[]) => c.reduce((a, b) => a + b, 0);
    return l.sort(ordem === "n" ? (a, b) => soma(b.c) - soma(a.c) || comparar(a.t.nome, b.t.nome) : (a, b) => comparar(a.t.nome, b.t.nome));
  }, [acervo, texto, ordem]);

  const menu = (t: Topico) => {
    const opcoes = ["Abrir", "Renomear", "Excluir", "Cancelar"];
    const escolher = (i: number) => {
      if (i === 0) router.push({ pathname: "/topicos/[uuid]", params: { uuid: t.uuid } });
      if (i === 1) acoes.abrir({ tipo: "renomear", uuid: t.uuid });
      if (i === 2) acoes.abrir({ tipo: "excluir", uuid: t.uuid });
    };
    if (Platform.OS === "ios") ActionSheetIOS.showActionSheetWithOptions({ options: opcoes, destructiveButtonIndex: 2, cancelButtonIndex: 3, title: t.nome }, escolher);
    else Alert.alert(t.nome, undefined, [
      { text: "Renomear", onPress: () => escolher(1) },
      { text: "Excluir", style: "destructive", onPress: () => escolher(2) },
      { text: "Cancelar", style: "cancel" },
    ]);
  };

  return (
    <View style={estilos.raiz}>
      <FlatList
        data={lista}
        keyExtractor={({ t }) => t.uuid}
        ListHeaderComponent={
          <View style={estilos.cabecalho}>
            <Txt suave>Agrupe seus registros por assunto. Toque em um tópico para ver tudo o que há nele.</Txt>
            <View style={estilos.filtros}>
              <View style={estilos.flex}><SearchBar valor={texto} onChange={setTexto} placeholder="Filtrar tópicos…" /></View>
              <View style={estilos.ordem}>
                <SelectField compacto label="Ordenar" valor={ordem} onChange={(v) => setOrdem(v as Ordem)}
                  opcoes={[{ valor: "az", rotulo: "A–Z" }, { valor: "n", rotulo: "Mais registros" }]} />
              </View>
            </View>
            {lista.length > 0 && <Txt variante="legenda">{plural(lista.length, "tópico", "tópicos")}</Txt>}
          </View>
        }
        renderItem={({ item: { t, c } }) => {
          const total = c.reduce((a, b) => a + b, 0);
          return (
            <Pressable
              onPress={() => router.push({ pathname: "/topicos/[uuid]", params: { uuid: t.uuid } })}
              onLongPress={podeGerenciarTopicos ? () => menu(t) : undefined}
              accessibilityRole="button"
              accessibilityLabel={`${t.nome}, ${plural(total, "registro", "registros")}`}
              accessibilityHint={podeGerenciarTopicos ? "Toque e segure para renomear ou excluir" : undefined}
              android_ripple={{ color: cores.surface3 }}
              style={[estilos.card, { backgroundColor: cores.surface1, borderColor: cores.border }]}
            >
              <View style={estilos.linha}>
                <Txt variante="subtitulo" style={estilos.flex} numberOfLines={2}>{t.nome}</Txt>
                {podeGerenciarTopicos && (
                  <Pressable onPress={() => menu(t)} hitSlop={12} accessibilityRole="button" accessibilityLabel={`Opções de ${t.nome}`}>
                    <Icon name="ellipsis-vertical" size={20} />
                  </Pressable>
                )}
              </View>
              <View style={estilos.contagens}>
                {TIPOS.map((k, i) => (
                  <View key={k} style={estilos.contagem}>
                    <Icon name={TIPO[k].icone} size={14} color={corDoTipo(cores, k)} />
                    <Txt variante="legenda" cor={c[i] ? cores.text1 : cores.text3}>{c[i]}</Txt>
                  </View>
                ))}
                <Txt variante="legenda" style={estilos.total}>{plural(total, "registro", "registros")}</Txt>
              </View>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <View>
            <EmptyState icone="pricetag-outline" titulo="Nenhum tópico encontrado"
              texto={texto && podeGerenciarTopicos ? `Que tal criar o tópico “${texto.trim()}”?` : undefined} />
            {!!texto.trim() && podeGerenciarTopicos && (
              <Button titulo={`Criar “${texto.trim()}”`} icone="add" onPress={() => void acoes.criar(texto.trim()).then((r) => r !== false && setTexto(""))} />
            )}
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: espaco.sm }} />}
        refreshControl={<RefreshControl refreshing={acervo.isRefetching} onRefresh={() => void acervo.refetch()} colors={[cores.primary]} tintColor={cores.primary} />}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={estilos.conteudo}
      />
      {podeGerenciarTopicos && <Fab rotulo="Novo tópico" onPress={() => acoes.abrir({ tipo: "criar" })} />}
      <DialogosTopico acoes={acoes} />
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1 },
  conteudo: { padding: espaco.lg, paddingBottom: 96, flexGrow: 1 },
  cabecalho: { gap: espaco.md, marginBottom: espaco.md },
  filtros: { flexDirection: "row", gap: espaco.sm },
  ordem: { width: 150 },
  card: { borderWidth: 1, borderRadius: raio.md, padding: espaco.lg, gap: espaco.sm },
  linha: { flexDirection: "row", alignItems: "center", gap: espaco.sm },
  contagens: { flexDirection: "row", alignItems: "center", gap: espaco.md },
  contagem: { flexDirection: "row", alignItems: "center", gap: 4 },
  total: { marginLeft: "auto" },
  flex: { flex: 1 },
});
