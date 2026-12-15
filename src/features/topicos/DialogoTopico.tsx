import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco, raio } from "@/core/theme/tokens";
import { plural } from "@/core/utils/texto";
import { Button, SelectField, TextField, Txt } from "@/shared/components";

/** Diálogo de nome (criar/renomear tópico). Devolve false em onSalvar para manter aberto. */
export function DialogoNome({ visivel, titulo, inicial = "", rotuloBotao = "Salvar", onSalvar, onFechar }: {
  visivel: boolean;
  titulo: string;
  inicial?: string;
  rotuloBotao?: string;
  onSalvar: (nome: string) => Promise<boolean | void>;
  onFechar: () => void;
}) {
  const [nome, setNome] = useState(inicial);
  const [erro, setErro] = useState<string>();
  const [salvando, setSalvando] = useState(false);
  const salvar = async () => {
    if (!nome.trim()) { setErro("Informe o nome do tópico."); return; }
    setSalvando(true);
    try {
      if ((await onSalvar(nome.trim())) !== false) onFechar();
    } finally {
      setSalvando(false);
    }
  };
  return (
    <Caixa visivel={visivel} onFechar={onFechar} titulo={titulo}>
      <TextField
        label="Nome do tópico" obrigatorio value={nome} maxLength={60} autoFocus erro={erro}
        onChangeText={(v) => { setNome(v); setErro(undefined); }} returnKeyType="done" onSubmitEditing={() => void salvar()}
      />
      <View style={estilos.botoes}>
        <Button titulo="Cancelar" variante="fantasma" onPress={onFechar} style={estilos.flex} />
        <Button titulo={rotuloBotao} carregando={salvando} onPress={() => void salvar()} style={estilos.flex} />
      </View>
    </Caixa>
  );
}

/** Excluir tópico: sem registros só confirma; com registros pede o destino (como no site). */
export function DialogoExcluirTopico({ visivel, nome, qtd, outros, onConfirmar, onFechar }: {
  visivel: boolean;
  nome: string;
  qtd: number;
  outros: { uuid: string; nome: string }[];
  onConfirmar: (destino?: string) => Promise<boolean | void>;
  onFechar: () => void;
}) {
  const [destino, setDestino] = useState("");
  const [erro, setErro] = useState<string>();
  const [excluindo, setExcluindo] = useState(false);
  const confirmar = async () => {
    if (qtd && !destino) { setErro("Escolha um tópico de destino."); return; }
    setExcluindo(true);
    try {
      if ((await onConfirmar(destino || undefined)) !== false) onFechar();
    } finally {
      setExcluindo(false);
    }
  };
  return (
    <Caixa visivel={visivel} onFechar={onFechar} titulo={`Excluir “${nome}”?`}>
      <Txt suave>
        {qtd
          ? `Este tópico tem ${plural(qtd, "registro", "registros")}. Para não perder nada, escolha para qual tópico eles serão movidos:`
          : "Este tópico não possui registros."}
      </Txt>
      {qtd > 0 && (
        <SelectField
          label="Mover registros para" buscavel valor={destino} placeholder="Selecione o tópico de destino…" erro={erro}
          opcoes={outros.map((o) => ({ valor: o.uuid, rotulo: o.nome }))} onChange={(v) => { setDestino(v); setErro(undefined); }}
        />
      )}
      <View style={estilos.botoes}>
        <Button titulo="Cancelar" variante="fantasma" onPress={onFechar} style={estilos.flex} />
        <Button titulo={qtd ? "Mover e excluir" : "Excluir"} variante="perigo" carregando={excluindo} onPress={() => void confirmar()} style={estilos.flex} />
      </View>
    </Caixa>
  );
}

function Caixa({ visivel, titulo, onFechar, children }: { visivel: boolean; titulo: string; onFechar: () => void; children: React.ReactNode }) {
  const { cores } = useTheme();
  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={onFechar}>
      <KeyboardAvoidingView style={estilos.centro} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable style={estilos.fundo} onPress={onFechar} accessibilityLabel="Fechar" />
        <View style={[estilos.caixa, { backgroundColor: cores.surface1 }]}>
          <Txt variante="subtitulo" accessibilityRole="header">{titulo}</Txt>
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const estilos = StyleSheet.create({
  centro: { flex: 1, justifyContent: "center", padding: espaco.lg },
  fundo: { ...StyleSheet.absoluteFill, backgroundColor: "#00000066" },
  caixa: { borderRadius: raio.lg, padding: espaco.xl, gap: espaco.lg },
  botoes: { flexDirection: "row", gap: espaco.sm },
  flex: { flex: 1 },
});
