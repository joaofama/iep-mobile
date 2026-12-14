import { Alert, Platform, ToastAndroid } from "react-native";

import { getErrorMessage } from "@/core/utils/errors";

/** Aviso curto: toast no Android, alerta no iOS. */
export function notify(mensagem: string) {
  if (Platform.OS === "android") ToastAndroid.show(mensagem, ToastAndroid.SHORT);
  else Alert.alert(mensagem);
}

/** Erro em alerta, com a mensagem amigável da API ou da conexão. */
export function notifyErro(erro: unknown, titulo = "Não foi possível concluir") {
  Alert.alert(titulo, getErrorMessage(erro));
}

/** Confirmação para ações destrutivas e para sair. Resolve true só se confirmar. */
export function confirmar(titulo: string, mensagem: string, textoConfirmar = "Confirmar", destrutivo = false): Promise<boolean> {
  return new Promise((resolve) => {
    Alert.alert(
      titulo,
      mensagem,
      [
        { text: "Cancelar", style: "cancel", onPress: () => resolve(false) },
        { text: textoConfirmar, style: destrutivo ? "destructive" : "default", onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
