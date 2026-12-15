import * as SecureStore from "expo-secure-store";
import { useMemo, useState } from "react";
import { FlatList, Pressable, RefreshControl, StyleSheet, View } from "react-native";

import { SEARCH_DEBOUNCE_MS } from "@/core/config/app";
import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco } from "@/core/theme/tokens";
import { plural } from "@/core/utils/texto";
import { usePermissoes } from "@/features/perfil/hooks";
import type { TipoRecurso } from "@/models/Recurso";
import { Button, Card, EmptyState, Fab, Icon, SearchBar, SelectField, Txt } from "@/shared/components";
import { useDebounce } from "@/shared/hooks/useDebounce";

import { EstadoAcervo } from "./EstadoAcervo";
import { FatoresModal } from "./FatoresModal";
import { useAcervo } from "./hooks";
import { RecursoCard } from "./RecursoCard";
import { casa, ORDENS, ordenar, type Ordem } from "./regras";
import { corDoTipo, TIPO } from "./tipos";
import { useAcoesRecurso } from "./useAcoesRecurso";

const BLOCO = 30;
/** preferência "dica dispensada" (SecureStore é o único armazenamento persistente do app) */
const CHAVE_DICA = "iep.dica-fatores-off";

/** Lista de um tipo (Ilustrações, Experiências ou Pensamentos), como a do site. */
export function ListaTipo({ tipo }: { tipo: TipoRecurso }) {
  return <EstadoAcervo>{() => <Conteudo tipo={tipo} />}</EstadoAcervo>;
}

function Conteudo({ tipo }: { tipo: TipoRecurso }) {
  const T = TIPO[tipo];
  const { cores } = useTheme();
  const acervo = useAcervo();
  const { podeIncluir } = usePermissoes();
  const acoes = useAcoesRecurso();
  const [texto, setTexto] = useState("");
  const q = useDebounce(texto, SEARCH_DEBOUNCE_MS / 2);
  const [topico, setTopico] = useState("");
  const [ordem, setOrdem] = useState<Ordem>("az");
  const [limite, setLimite] = useState(BLOCO);
  const [fatores, setFatores] = useState(false);
  const [dica, setDica] = useState(() => tipo === "Ilustracao" && SecureStore.getItem(CHAVE_DICA) !== "1");

  const escopo = useMemo(() => acervo.doTipo(tipo), [acervo, tipo]);
  const lista = useMemo(
    () => ordenar(escopo.filter((r) => (!topico || r.topicoUuid === topico) && casa(r, q)), ordem),
    [escopo, topico, q, ordem],
  );
  const ids = useMemo(() => lista.map((r) => r.uuid), [lista]);
  const filtrado = !!(q.trim() || topico);
  const limpar = () => { setTexto(""); setTopico(""); setLimite(BLOCO); };

  const opcoesTopico = useMemo(
    () => [
      { valor: "", rotulo: "Todos os tópicos" },
      ...acervo.topicosOrdenados.map((t) => ({ valor: t.uuid, rotulo: t.nome, detalhe: String(escopo.filter((r) => r.topicoUuid === t.uuid).length) })),
    ],
    [acervo.topicosOrdenados, escopo],
  );

  const cabecalho = (
    <View style={estilos.cabecalho}>
      <Txt suave>{T.desc}</Txt>
      {dica && (
        <Card style={estilos.dica}>
          <Icon name="information-circle" size={22} color={cores.primary} />
          <Pressable style={estilos.flex} onPress={() => setFatores(true)} accessibilityRole="button">
            <Txt>
              <Txt variante="rotulo">Dica: </Txt>conheça os <Txt variante="rotulo" cor={cores.primary}>4 fatores que tornam uma ilustração eficaz</Txt>.
            </Txt>
          </Pressable>
          <Pressable
            onPress={() => { SecureStore.setItem(CHAVE_DICA, "1"); setDica(false); }}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="Dispensar dica"
          >
            <Icon name="close" size={20} />
          </Pressable>
        </Card>
      )}
      <SearchBar valor={texto} onChange={(v) => { setTexto(v); setLimite(BLOCO); }} placeholder="Filtrar por palavra, título, fonte ou tópico…" />
      <View style={estilos.filtros}>
        <View style={estilos.flex}>
          <SelectField compacto buscavel label="Tópico" valor={topico} opcoes={opcoesTopico} onChange={(v) => { setTopico(v); setLimite(BLOCO); }} />
        </View>
        <View style={estilos.ordem}>
          <SelectField compacto label="Ordenar" valor={ordem} opcoes={ORDENS} onChange={(v) => setOrdem(v as Ordem)} />
        </View>
      </View>
      {escopo.length > 0 && lista.length > 0 && (
        <View style={estilos.meta}>
          <Txt variante="legenda">
            {filtrado ? `${plural(lista.length, "resultado", "resultados")} de ${escopo.length.toLocaleString("pt-BR")}` : plural(escopo.length, "registro", "registros")}
          </Txt>
          {filtrado && <Pressable onPress={limpar} hitSlop={10} accessibilityRole="button"><Txt variante="rotulo" cor={cores.primary}>Limpar filtros</Txt></Pressable>}
        </View>
      )}
    </View>
  );

  const vazio = !escopo.length ? (
    <EmptyState icone={T.icone} titulo={`Nenhuma ${T.label.toLowerCase()} cadastrada`} texto={podeIncluir ? "Toque em + para adicionar o primeiro registro." : undefined} />
  ) : (
    <View>
      <EmptyState titulo="Nenhum resultado" texto="Tente outra palavra ou remova alguns filtros." />
      <Button titulo="Limpar filtros" variante="contorno" onPress={limpar} />
    </View>
  );

  return (
    <View style={estilos.raiz}>
      <FlatList
        data={lista.slice(0, limite)}
        keyExtractor={(r) => r.uuid}
        renderItem={({ item }) => <RecursoCard item={item} q={q} ids={ids} />}
        ListHeaderComponent={cabecalho}
        ListEmptyComponent={vazio}
        ItemSeparatorComponent={() => <View style={{ height: espaco.sm }} />}
        onEndReached={() => { if (limite < lista.length) setLimite((l) => l + BLOCO); }}
        onEndReachedThreshold={0.5}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={acervo.isRefetching} onRefresh={() => void acervo.refetch()} colors={[corDoTipo(cores, tipo)]} tintColor={corDoTipo(cores, tipo)} />}
        contentContainerStyle={estilos.conteudo}
      />
      {podeIncluir && <Fab rotulo={T.novo} onPress={() => acoes.novo({ tipo })} />}
      <FatoresModal visivel={fatores} onFechar={() => setFatores(false)} />
    </View>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1 },
  conteudo: { padding: espaco.lg, paddingBottom: 96, flexGrow: 1 },
  cabecalho: { gap: espaco.md, marginBottom: espaco.md },
  dica: { flexDirection: "row", alignItems: "center", gap: espaco.sm, padding: espaco.md },
  filtros: { flexDirection: "row", gap: espaco.sm },
  ordem: { width: 150 },
  meta: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  flex: { flex: 1 },
});
