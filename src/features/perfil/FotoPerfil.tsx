import * as ImagePicker from "expo-image-picker";
import { StyleSheet, View } from "react-native";

import { espaco } from "@/core/theme/tokens";
import { Avatar, Button, Txt } from "@/shared/components";
import { notify, notifyErro } from "@/shared/feedback";

import { useAtualizarFoto } from "./hooks";

const MAX_BYTES = 2048 * 1024;

/** Foto do perfil: escolhe na galeria (sem pedir acesso a todas as fotos) e envia à API. */
export function FotoPerfil({ nome, fotoUrl }: { nome: string; fotoUrl: string | null }) {
  const enviar = useAtualizarFoto();
  // a URL não muda ao trocar a foto: o parâmetro força recarregar a imagem
  const uri = fotoUrl ? `${fotoUrl}${fotoUrl.includes("?") ? "&" : "?"}v=${enviar.submittedAt || 0}` : null;

  const escolher = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    if (r.canceled || !r.assets[0]) return;
    const a = r.assets[0];
    const tipo = a.mimeType === "image/png" ? "image/png" : "image/jpeg";
    if (a.fileSize && a.fileSize > MAX_BYTES) { notify("A foto deve ter no máximo 2 MB"); return; }
    try {
      await enviar.mutateAsync({ uri: a.uri, nome: tipo === "image/png" ? "foto.png" : "foto.jpg", tipo });
      notify("Foto atualizada");
    } catch (e) {
      notifyErro(e, "Não foi possível enviar a foto");
    }
  };

  return (
    <View style={estilos.raiz}>
      <Avatar nome={nome} fotoUrl={uri} tamanho={96} />
      <Button titulo={fotoUrl ? "Trocar foto" : "Enviar foto"} icone="camera-outline" variante="contorno" pequeno carregando={enviar.isPending} onPress={() => void escolher()} />
      <Txt variante="legenda">JPG ou PNG, até 2 MB.</Txt>
    </View>
  );
}

const estilos = StyleSheet.create({ raiz: { alignItems: "center", gap: espaco.sm } });
