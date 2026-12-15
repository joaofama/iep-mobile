import { useMemo, useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTheme } from "@/core/theme/ThemeProvider";
import { ALVO_TOQUE, espaco, fonte, raio } from "@/core/theme/tokens";
import { fold } from "@/core/utils/texto";

import { FieldShell } from "./Field";
import { Icon } from "./Icon";
import { SearchBar } from "./SearchBar";
import { Txt } from "./Txt";

export interface OpcaoSelect {
  valor: string;
  rotulo: string;
  /** texto à direita (ex.: contagem) */
  detalhe?: string;
}

interface SelectFieldProps {
  label: string;
  /** rótulo escondido (só para leitores de tela) — use em filtros compactos */
  compacto?: boolean;
  valor: string;
  opcoes: OpcaoSelect[];
  onChange: (v: string) => void;
  placeholder?: string;
  obrigatorio?: boolean;
  erro?: string;
  /** campo de busca dentro da lista (listas longas, ex.: tópicos) */
  buscavel?: boolean;
  testID?: string;
}

/** Lista de escolha em folha modal (substitui o <select> do site, com busca opcional). */
export function SelectField({ label, compacto, valor, opcoes, onChange, placeholder = "Selecione…", obrigatorio, erro, buscavel, testID }: SelectFieldProps) {
  const { cores } = useTheme();
  const insets = useSafeAreaInsets();
  const [aberto, setAberto] = useState(false);
  const [busca, setBusca] = useState("");
  const atual = opcoes.find((o) => o.valor === valor);
  const filtradas = useMemo(
    () => (busca.trim() ? opcoes.filter((o) => fold(o.rotulo).includes(fold(busca).trim())) : opcoes),
    [opcoes, busca],
  );

  const caixa = (
    <Pressable
      onPress={() => { setBusca(""); setAberto(true); }}
      accessibilityRole="button"
      accessibilityLabel={`${label}: ${atual?.rotulo ?? placeholder}`}
      testID={testID}
      style={[estilos.caixa, { borderColor: erro ? cores.danger : cores.border, backgroundColor: cores.surface1 }]}
    >
      <Txt style={estilos.valor} cor={atual ? cores.text1 : cores.text3} numberOfLines={1}>{atual?.rotulo ?? placeholder}</Txt>
      <Icon name="chevron-down" size={18} color={cores.text3} />
    </Pressable>
  );

  return (
    <>
      {compacto ? caixa : <FieldShell label={label} obrigatorio={obrigatorio} erro={erro}>{caixa}</FieldShell>}
      <Modal visible={aberto} animationType="slide" transparent onRequestClose={() => setAberto(false)}>
        <Pressable style={estilos.fundo} onPress={() => setAberto(false)} accessibilityLabel="Fechar" />
        <View style={[estilos.folha, { backgroundColor: cores.surface1, paddingBottom: insets.bottom + espaco.md }]}>
          <View style={estilos.cabecalho}>
            <Txt variante="subtitulo" style={estilos.flex}>{label}</Txt>
            <Pressable onPress={() => setAberto(false)} hitSlop={12} accessibilityRole="button" accessibilityLabel="Fechar">
              <Icon name="close" size={24} />
            </Pressable>
          </View>
          {buscavel && <View style={estilos.busca}><SearchBar valor={busca} onChange={setBusca} placeholder={`Buscar ${label.toLowerCase()}…`} /></View>}
          <FlatList
            data={filtradas}
            keyExtractor={(o) => o.valor || "__vazio"}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => {
              const sel = item.valor === valor;
              return (
                <Pressable
                  onPress={() => { onChange(item.valor); setAberto(false); }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: sel }}
                  android_ripple={{ color: cores.surface3 }}
                  style={[estilos.opcao, { borderBottomColor: cores.border }]}
                >
                  <Txt style={estilos.flex} cor={sel ? cores.primary : cores.text1}>{item.rotulo}</Txt>
                  {item.detalhe && <Txt variante="legenda">{item.detalhe}</Txt>}
                  {sel && <Icon name="checkmark" size={20} color={cores.primary} />}
                </Pressable>
              );
            }}
            ListEmptyComponent={<Txt suave centro style={estilos.vazio}>Nada encontrado.</Txt>}
          />
        </View>
      </Modal>
    </>
  );
}

const estilos = StyleSheet.create({
  caixa: {
    minHeight: ALVO_TOQUE, borderWidth: 1.5, borderRadius: raio.md, paddingHorizontal: espaco.md,
    flexDirection: "row", alignItems: "center", gap: espaco.sm,
  },
  valor: { flex: 1, fontSize: fonte.base },
  fundo: { flex: 1, backgroundColor: "#00000066" },
  folha: { maxHeight: "75%", borderTopLeftRadius: raio.lg, borderTopRightRadius: raio.lg, paddingTop: espaco.md },
  cabecalho: { flexDirection: "row", alignItems: "center", paddingHorizontal: espaco.lg, paddingBottom: espaco.sm },
  busca: { paddingHorizontal: espaco.lg, paddingBottom: espaco.sm },
  opcao: {
    minHeight: ALVO_TOQUE + 4, flexDirection: "row", alignItems: "center", gap: espaco.md,
    paddingHorizontal: espaco.lg, borderBottomWidth: StyleSheet.hairlineWidth,
  },
  flex: { flex: 1 },
  vazio: { padding: espaco.xl },
});
