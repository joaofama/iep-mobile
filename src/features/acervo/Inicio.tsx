import { useMemo, useState } from "react";
import { Pressable, RefreshControl, ScrollView, SectionList, StyleSheet, View } from "react-native";

import { SEARCH_DEBOUNCE_MS } from "@/core/config/app";
import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco, raio } from "@/core/theme/tokens";
import { plural } from "@/core/utils/texto";
import { TIPOS, type Recurso, type TipoRecurso } from "@/models/Recurso";
import { Card, Chip, EmptyState, Icon, SearchBar, SelectField, Txt } from "@/shared/components";
import { useDebounce } from "@/shared/hooks/useDebounce";

import { EstadoAcervo } from "./EstadoAcervo";
import { useAcervo } from "./hooks";
import { RecursoCard } from "./RecursoCard";
import { CAMPOS, casa, ordenar, type Campo } from "./regras";
import { corDoTipo, TIPO } from "./tipos";
import { useAcoesRecurso } from "./useAcoesRecurso";

/** Início: pensamento para refletir + pesquisa no acervo (a mesma do site). */
export function Inicio() {
  return <EstadoAcervo>{() => <Conteudo />}</EstadoAcervo>;
}

function Conteudo() {
  const { cores } = useTheme();
  const acervo = useAcervo();
  const [texto, setTexto] = useState("");
  const q = useDebounce(texto, SEARCH_DEBOUNCE_MS / 2).trim();
  const [tipos, setTipos] = useState<Set<TipoRecurso>>(() => new Set(TIPOS));
  const [campo, setCampo] = useState<Campo>("todos");
  const [topico, setTopico] = useState("");

  const base = useMemo(
    () => acervo.recursos.filter((r) => (!topico || r.topicoUuid === topico) && casa(r, q, campo)),
    [acervo.recursos, topico, q, campo],
  );
  const pesquisando = !!(q || topico);
  const secoes = useMemo(
    () =>
      TIPOS.filter((t) => tipos.has(t))
        .map((t) => ({ tipo: t, data: ordenar(base.filter((r) => r.tipo === t), "az") }))
        .filter((s) => s.data.length),
    [base, tipos],
  );
  const ids = useMemo(() => secoes.flatMap((s) => s.data.map((r) => r.uuid)), [secoes]);
  const total = secoes.reduce((n, s) => n + s.data.length, 0);

  const alternar = (t: TipoRecurso) =>
    setTipos((s) => {
      const n = new Set(s);
      if (n.has(t)) n.delete(t);
      else n.add(t);
      return n.size ? n : new Set(TIPOS);
    });

  const cabecalho = (
    <View style={estilos.cabecalho}>
      <PensamentoParaRefletir />
      <View style={estilos.titulo}>
        <Icon name="search" size={20} color={cores.primary} />
        <Txt variante="subtitulo">Pesquisar</Txt>
      </View>
      <Txt variante="legenda">Os resultados aparecem enquanto você digita — acentos e maiúsculas não importam.</Txt>
      <SearchBar valor={texto} onChange={setTexto} placeholder="Digite uma ou mais palavras…" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={estilos.chips} keyboardShouldPersistTaps="handled">
        {TIPOS.map((t) => (
          <Chip
            key={t}
            rotulo={TIPO[t].plural}
            icone={TIPO[t].icone}
            cor={corDoTipo(cores, t)}
            ativo={tipos.has(t)}
            onPress={() => alternar(t)}
            contagem={pesquisando ? base.filter((r) => r.tipo === t).length : undefined}
          />
        ))}
      </ScrollView>
      <View style={estilos.filtros}>
        <View style={estilos.flex}>
          <SelectField compacto label="Procurar em" valor={campo} opcoes={CAMPOS} onChange={(v) => setCampo(v as Campo)} />
        </View>
        <View style={estilos.flex}>
          <SelectField
            compacto
            buscavel
            label="Tópico"
            valor={topico}
            opcoes={[{ valor: "", rotulo: "Todos os tópicos" }, ...acervo.topicosOrdenados.map((t) => ({ valor: t.uuid, rotulo: t.nome }))]}
            onChange={setTopico}
          />
        </View>
      </View>
      {pesquisando && total > 0 && <Txt variante="legenda">{plural(total, "registro encontrado", "registros encontrados")}</Txt>}
    </View>
  );

  const vazio = !pesquisando ? (
    <EmptyState icone="search" titulo="O que você procura?" texto="Digite uma palavra como amor, oração ou o nome de uma publicação." />
  ) : (
    <EmptyState titulo={`Nada encontrado${q ? ` para “${q}”` : ""}`} texto="Verifique a ortografia, tente um sinônimo ou procure “Em todos os campos”." />
  );

  return (
    <SectionList
      sections={pesquisando ? secoes : []}
      keyExtractor={(r) => r.uuid}
      renderItem={({ item }) => <RecursoCard item={item} q={q} campo={campo} ids={ids} />}
      renderSectionHeader={({ section }) => (
        <View style={[estilos.grupo, { backgroundColor: cores.bg }]}>
          <Icon name={TIPO[section.tipo].icone} size={16} color={corDoTipo(cores, section.tipo)} />
          <Txt variante="rotulo" cor={corDoTipo(cores, section.tipo)}>{TIPO[section.tipo].plural}</Txt>
          <Txt variante="legenda">{plural(section.data.length, "resultado", "resultados")}</Txt>
        </View>
      )}
      stickySectionHeadersEnabled
      ListHeaderComponent={cabecalho}
      ListEmptyComponent={vazio}
      ItemSeparatorComponent={() => <View style={{ height: espaco.sm }} />}
      keyboardShouldPersistTaps="handled"
      initialNumToRender={12}
      refreshControl={<RefreshControl refreshing={acervo.isRefetching} onRefresh={() => void acervo.refetch()} colors={[cores.primary]} tintColor={cores.primary} />}
      contentContainerStyle={estilos.conteudo}
    />
  );
}

/** Pensamento ao acaso (como o topo do site); tocar abre, "outro" sorteia de novo. */
function PensamentoParaRefletir() {
  const { cores } = useTheme();
  const acervo = useAcervo();
  const acoes = useAcoesRecurso();
  const pensamentos = useMemo(() => acervo.doTipo("Pensamento"), [acervo]);
  const [indice, setIndice] = useState(() => Math.random());
  const p: Recurso | undefined = pensamentos[Math.floor(indice * pensamentos.length)];
  if (!p) return null;
  return (
    <Card style={[estilos.pensamento, { borderLeftColor: cores.pensamento }]}>
      <View style={estilos.pensamentoTopo}>
        <Icon name="chatbox-ellipses-outline" size={16} color={cores.pensamento} />
        <Txt variante="legenda" style={estilos.flex} cor={cores.pensamento}>PENSAMENTO PARA REFLETIR</Txt>
        <Pressable onPress={() => setIndice(Math.random())} hitSlop={10} accessibilityRole="button" accessibilityLabel="Outro pensamento">
          <Icon name="shuffle" size={20} color={cores.pensamento} />
        </Pressable>
      </View>
      <Pressable onPress={() => acoes.abrir(p)} accessibilityRole="button" accessibilityHint="Abre o pensamento">
        <Txt style={estilos.pensamentoTexto} numberOfLines={5}>{p.texto}</Txt>
      </Pressable>
    </Card>
  );
}

const estilos = StyleSheet.create({
  conteudo: { padding: espaco.lg, paddingBottom: espaco.xxl, flexGrow: 1 },
  cabecalho: { gap: espaco.md, marginBottom: espaco.md },
  titulo: { flexDirection: "row", alignItems: "center", gap: espaco.sm, marginTop: espaco.sm },
  chips: { gap: espaco.sm, paddingVertical: 2 },
  filtros: { flexDirection: "row", gap: espaco.sm },
  grupo: { flexDirection: "row", alignItems: "center", gap: espaco.sm, paddingVertical: espaco.sm, borderRadius: raio.sm },
  pensamento: { borderLeftWidth: 4, gap: espaco.sm },
  pensamentoTopo: { flexDirection: "row", alignItems: "center", gap: espaco.xs },
  pensamentoTexto: { fontStyle: "italic", fontSize: 16, lineHeight: 24 },
  flex: { flex: 1 },
});
