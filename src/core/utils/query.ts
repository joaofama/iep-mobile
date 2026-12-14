type Valor = string | number | boolean | null | undefined;

/** Monta "?a=1&b=2" ignorando valores vazios; arrays repetem a chave (tipos=A&tipos=B). */
export function qs(params: Record<string, Valor | Valor[]>): string {
  const partes: string[] = [];
  for (const [chave, v] of Object.entries(params)) {
    for (const item of Array.isArray(v) ? v : [v]) {
      if (item === null || item === undefined || item === "") continue;
      partes.push(`${encodeURIComponent(chave)}=${encodeURIComponent(String(item))}`);
    }
  }
  return partes.length ? `?${partes.join("&")}` : "";
}
