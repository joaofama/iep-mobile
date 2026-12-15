/** Nome de arquivo seguro para o PDF (sem caracteres inválidos no Android/iOS), terminando em .pdf. */
export function nomeArquivoSeguro(nome: string): string {
  const limpo = nome.replace(/[\\/:*?"<>|\u0000-\u001f“”‘’´`']/g, "").replace(/\s+/g, " ").trim();
  const base = limpo.replace(/\.pdf$/i, "") || "IEP";
  return `${base.slice(0, 90).trim()}.pdf`;
}
