import { router, Stack } from "expo-router";
import { useMemo, useState } from "react";
import { FlatList, Pressable, ScrollView, StyleSheet, View } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco } from "@/core/theme/tokens";
import { comparar, plural } from "@/core/utils/texto";
import { EstadoAcervo } from "@/features/acervo/EstadoAcervo";
import { useAcervo } from "@/features/acervo/hooks";
import { RecursoCard } from "@/features/acervo/RecursoCard";
import { tituloDe } from "@/features/acervo/regras";
import { corDoTipo, TIPO } from "@/features/acervo/tipos";
import { useAcoesRecurso } from "@/features/acervo/useAcoesRecurso";
import { usePermissoes } from "@/features/perfil/hooks";
import { TIPOS, type TipoRecurso } from "@/models/Recurso";
import { Button, Chip, EmptyState, Fab, Icon, Txt } from "@/shared/components";

import { DialogosTopico } from "./Dialogos";
import { useAcoesTopico } from "./useAcoesTopico";

type Aba = "todos" | TipoRecurso;

/** Página do tópico: registros por tipo e (Administrador) renomear/excluir. */
export function PaginaTopico({ uuid }: { uuid: string }) {
  return <EstadoAcervo>{() => <Conteudo uuid={uuid} />}</EstadoAcervo>;
}

function Conteudo({ uuid }: { uuid: string }) {
  const { cores } = useTheme();
  const acervo = useAcervo();
  const { podeIncluir, podeGerenciarTopicos } = usePermissoes();
  const acoesRecurso = useAcoesRecurso();
  const acoes = useAcoesTopico();
  const [aba, setAba] = useState<Aba>("todos");
  const t = acervo.topico(uuid);

  const todos = useMemo(
    () => acervo.recursos.filter((r) => r.topicoUuid === uuid).sort((a, b) => comparar(tituloDe(a), tituloDe(b))),
    [acervo.recursos, uuid],
  );
  const lista = aba === "todos" ? todos : todos.filter((r) => r.tipo === aba);
  const ids = useMemo(() => lista.map((r) => r.uuid), [lista]);

  if (!t) {
    return (
      <View style={estilos.raiz}>
        <EmptyState icone="pricetag-outline" titulo="Tópico não encontrado" texto="Ele pode ter sido excluído." />
        <Button titulo="Ver todos os tópicos" onPress={() => router.replace("/topicos")} />
      </View>
    );
  }

  return (
    <View style={estilos.raiz}>
      <Stack.Screen
        options={{
          title: t.nome,
          headerRight: podeGerenciarTopicos
            ? () => (
                <View style={estilos.acoesTopo}>
                  <Pressable onPress={() => acoes.abrir({ tipo: "renomear", uuid })} hitSlop={10} accessibilityRole="button" accessibilityLabel="Renomear tópico">
                    <Icon name="create-outline" size={22} color={cores.onHeader} />
                  </Pressable>
                  <Pressable onPress={() => acoes.abrir({ tipo: "excluir", uuid })} hitSlop={10} accessibilityRole="button" accessibilityLabel="Excluir tópico">
                    <Icon name="trash-outline" size={22} color={cores.onHeader} />
                  </Pressable>
                </View>
              )
            : undefined,
        }}
      />
      <FlatList
        data={lista}
        keyExtractor={(r) => r.uuid}
        renderItem={({ item }) => <RecursoCard item={item} mostrarTipo={aba === "todos"} ids={ids} />}
        ListHeaderComponent={
          <View style={estilos.cabecalho}>
            <Txt suave>{plural(todos.length, "registro", "registros")} neste tópico</Txt>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.abas}>
              <Chip rotulo="Todos" ativo={aba === "todos"} onPress={() => setAba("todos")} contagem={todos.length} />
              {TIPOS.map((k) => (
                <Chip key={k} rotulo={TIPO[k].plural} icone={TIPO[k].icone} cor={corDoTipo(cores, k)} ativo={aba === k}
                  onPress={() => setAba(k)} contagem={todos.filter((r) => r.tipo === k).length} />
              ))}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={<EmptyState icone="pricetag-outline" titulo="Nada por aqui ainda" texto={podeIncluir ? "Toque em + para adicionar um registro a este tópico." : undefined} />}
        ItemSeparatorComponent={() => <View style={{ height: espaco.sm }} />}
        contentContainerStyle={estilos.conteudo}
      />
      {podeIncluir && <Fab rotulo="Novo registro neste tópico" onPress={() => acoesRecurso.novo({ topico: uuid, ...(aba !== "todos" ? { tipo: aba } : {}) })} />}
      <DialogosTopico acoes={acoes} aoExcluir={() => router.back()} />
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1 },
  conteudo: { padding: espaco.lg, paddingBottom: 96, flexGrow: 1 },
  cabecalho: { gap: espaco.md, marginBottom: espaco.md },
  abas: { gap: espaco.sm },
  acoesTopo: { flexDirection: "row", gap: espaco.lg, marginRight: espaco.xs },
});
