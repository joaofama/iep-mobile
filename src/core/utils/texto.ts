import { LOCALE } from "@/core/config/app";

/** Número + palavra no singular/plural, com separador de milhar pt-BR. */
export const plural = (n: number, um: string, varios: string) => `${n.toLocaleString(LOCALE)} ${n === 1 ? um : varios}`;

/** Remove acentos e maiúsculas preservando o índice de cada caractere (para destacar trechos). */
export function fold(s: string | null | undefined): string {
  const t = String(s ?? "");
  let r = "";
  for (const c of t) {
    const base = c.normalize("NFD")[0] || c;
    // mantém um caractere por posição (alguns caracteres viram 2 unidades em minúscula)
    r += (base.toLowerCase()[0] ?? base).padEnd(c.length, " ");
  }
  return r;
}

/** Palavras da busca, sem acento e em minúsculas. */
export const termos = (q: string) => fold(q).trim().split(/\s+/).filter(Boolean);

/** Trecho a partir do primeiro termo encontrado (cartões de resultado), como no site. */
export function trecho(texto: string | null | undefined, q: string, tamanho = 240): string {
  let t = String(texto ?? "").replace(/\s+/g, " ").trim();
  const ts = termos(q);
  if (ts.length) {
    const i = fold(t).indexOf(ts[0]);
    if (i > 80) t = "…" + t.slice(i - 60);
  }
  return t.length > tamanho ? t.slice(0, tamanho) + "…" : t;
}

/** Comparação em pt-BR (ordem alfabética com acentos). */
export const comparar = (a: string, b: string) => a.localeCompare(b, LOCALE);

/** Celular: (11) 98765-4321 / (11) 3456-7890. */
export function fmtCelular(v: string | null | undefined): string {
  const d = String(v ?? "").replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** Datas da API vêm em UTC sem "Z": marca como UTC antes de converter. */
export function dataUtc(s: string | null | undefined): Date | null {
  if (!s) return null;
  const d = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function fmtDataHora(s: string | null | undefined): string {
  const d = dataUtc(s);
  return d ? d.toLocaleString(LOCALE, { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
}

export function fmtData(s: string | null | undefined): string {
  const d = dataUtc(s);
  return d ? d.toLocaleDateString(LOCALE) : "—";
}

/** "há 5 min", "há 3 dias"… (último acesso). */
export function fmtRelativo(s: string | null | undefined, agora = Date.now()): string {
  const d = dataUtc(s);
  if (!d) return "—";
  const min = Math.round((agora - d.getTime()) / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const dias = Math.round(h / 24);
  if (dias < 30) return `há ${plural(dias, "dia", "dias")}`;
  return fmtData(s);
}
