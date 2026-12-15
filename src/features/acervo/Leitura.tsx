import { router, Stack } from "expo-router";
import { useEffect } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco } from "@/core/theme/tokens";
import { usePermissoes } from "@/features/perfil/hooks";
import { EmptyState, Icon, Txt } from "@/shared/components";

import { EstadoAcervo } from "./EstadoAcervo";
import { useAcervo } from "./hooks";
import { vizinhos } from "./navegacao";
import { SeloTipo, SeloTopico } from "./Selos";
import { corDoTipo, TIPO } from "./tipos";
import { useAcoesRecurso } from "./useAcoesRecurso";

/** Leitura de um registro (a gaveta do site): anterior/próximo, copiar, compartilhar, PDF, editar e excluir. */
export function Leitura({ uuid }: { uuid: string }) {
  return <EstadoAcervo>{() => <Conteudo uuid={uuid} />}</EstadoAcervo>;
}

function Conteudo({ uuid }: { uuid: string }) {
  const { cores } = useTheme();
  const insets = useSafeAreaInsets();
  const acervo = useAcervo();
  const { podeAlterar } = usePermissoes();
  const acoes = useAcoesRecurso();
  const r = acervo.recurso(uuid);
  const { anterior, proximo, posicao, total } = vizinhos(uuid);
  const ir = (destino?: string) => destino && router.setParams({ uuid: destino });

  // registro excluído (aqui ou por outra pessoa) enquanto aberto
  useEffect(() => {
    if (!r && acervo.data && router.canGoBack()) router.back();
  }, [r, acervo.data]);

  if (!r) return <EmptyState icone="document-outline" titulo="Registro não encontrado" texto="Ele pode ter sido excluído." />;
  const T = TIPO[r.tipo];
  const cor = corDoTipo(cores, r.tipo);
  const pensamento = r.tipo === "Pensamento";
  const pode = podeAlterar(r);

  return (
    <View style={estilos.raiz}>
      <Stack.Screen
        options={{
          title: total > 1 ? `${posicao} de ${total}` : T.label,
          headerRight: () =>
            total > 1 ? (
              <View style={estilos.setas}>
                <Pressable onPress={() => ir(anterior)} disabled={!anterior} hitSlop={10} accessibilityRole="button" accessibilityLabel="Anterior" style={{ opacity: anterior ? 1 : 0.35 }}>
                  <Icon name="chevron-back" size={26} color={cores.onHeader} />
                </Pressable>
                <Pressable onPress={() => ir(proximo)} disabled={!proximo} hitSlop={10} accessibilityRole="button" accessibilityLabel="Próximo" style={{ opacity: proximo ? 1 : 0.35 }}>
                  <Icon name="chevron-forward" size={26} color={cores.onHeader} />
                </Pressable>
              </View>
            ) : null,
        }}
      />
      <ScrollView contentContainerStyle={estilos.conteudo}>
        <View style={estilos.selos}>
          <SeloTipo tipo={r.tipo} />
          <Pressable onPress={() => router.push({ pathname: "/topicos/[uuid]", params: { uuid: r.topicoUuid } })} accessibilityRole="link" accessibilityLabel={`Tópico ${r.topicoNome}`}>
            <SeloTopico nome={r.topicoNome} />
          </Pressable>
        </View>
        {!!r.titulo && <Txt variante="titulo" selectable>{r.titulo}</Txt>}
        {!!r.referencia && (
          <View style={estilos.ref}>
            <Icon name="book-outline" size={16} color={cores.text3} />
            <Txt suave style={estilos.flex} selectable>{r.referencia}</Txt>
          </View>
        )}
        <Txt
          selectable
          style={[estilos.texto, pensamento && [estilos.pensamento, { borderLeftColor: cor }]]}
        >
          {r.texto}
        </Txt>
      </ScrollView>
      <View style={[estilos.rodape, { borderTopColor: cores.border, backgroundColor: cores.surface1, paddingBottom: espaco.sm + insets.bottom }]}>
        <Acao icone="copy-outline" rotulo="Copiar" onPress={() => void acoes.copiar(r)} />
        <Acao icone="share-social-outline" rotulo="Enviar" onPress={() => acoes.compartilharTexto(r)} />
        <Acao icone="document-text-outline" rotulo="PDF" onPress={() => void acoes.pdf(r)} />
        {pode && <Acao icone="create-outline" rotulo="Editar" onPress={() => acoes.editar(r)} />}
        {pode && <Acao icone="trash-outline" rotulo="Excluir" perigo onPress={() => void acoes.excluir(r)} />}
      </View>
    </View>
  );
}

function Acao({ icone, rotulo, onPress, perigo }: { icone: React.ComponentProps<typeof Icon>["name"]; rotulo: string; onPress: () => void; perigo?: boolean }) {
  const { cores } = useTheme();
  const cor = perigo ? cores.danger : cores.primary;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={rotulo} android_ripple={{ color: cores.surface3, borderless: true }} style={estilos.acao}>
      <Icon name={icone} size={22} color={cor} />
      <Txt variante="legenda" cor={cor}>{rotulo}</Txt>
    </Pressable>
  );
}


const estilos = StyleSheet.create({
  raiz: { flex: 1 },
  conteudo: { padding: espaco.xl, gap: espaco.md },
  setas: { flexDirection: "row", gap: espaco.lg, marginRight: espaco.xs },
  selos: { flexDirection: "row", flexWrap: "wrap", gap: espaco.xs },
  ref: { flexDirection: "row", gap: espaco.xs, alignItems: "flex-start" },
  texto: { fontSize: 17, lineHeight: 27 },
  pensamento: { fontStyle: "italic", fontSize: 19, lineHeight: 29, borderLeftWidth: 3, paddingLeft: espaco.md },
  rodape: { flexDirection: "row", borderTopWidth: StyleSheet.hairlineWidth, paddingTop: espaco.xs },
  acao: { flex: 1, minHeight: 56, alignItems: "center", justifyContent: "center", gap: 2 },
  flex: { flex: 1 },
});
