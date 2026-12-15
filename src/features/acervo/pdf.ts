import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

import { recursoAutenticado } from "@/core/api/client";

import { nomeArquivoSeguro } from "./nomeArquivo";

/**
 * Baixa um PDF gerado pela API (com o token) para o cache do app e abre o compartilhar do
 * sistema (salvar em Arquivos, WhatsApp, imprimir…). O PDF é o mesmo do site.
 */
export async function baixarECompartilharPdf(endpoint: string, nome: string, titulo = "Compartilhar PDF") {
  const { uri, headers } = recursoAutenticado(endpoint);
  const destino = new File(Paths.cache, nomeArquivoSeguro(nome));
  const arquivo = await File.downloadFileAsync(uri, destino, { headers, idempotent: true });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(arquivo.uri, { mimeType: "application/pdf", dialogTitle: titulo, UTI: "com.adobe.pdf" });
  } else if (await File.canPreview(arquivo)) {
    await File.preview(arquivo, { title: titulo });
  }
  return arquivo;
}
