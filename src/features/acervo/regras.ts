import { comparar, fold, termos, trecho } from "@/core/utils/texto";
import type { Recurso } from "@/models/Recurso";

/** Onde procurar (filtro "Procurar em" do site). */
export type Campo = "todos" | "titulo" | "conteudo" | "referencia";

export const CAMPOS: { valor: Campo; rotulo: string }[] = [
  { valor: "todos", rotulo: "Em todos os campos" },
  { valor: "conteudo", rotulo: "No conteúdo" },
  { valor: "titulo", rotulo: "No título" },
  { valor: "referencia", rotulo: "Na fonte / referência" },
];

/** O registro tem TODAS as palavras da busca (sem diferenciar acentos e maiúsculas). */
export function casa(r: Recurso, q: string, campo: Campo = "todos"): boolean {
  const ts = termos(q);
  if (!ts.length) return true;
  const alvo = fold(
    campo === "titulo" ? r.titulo
      : campo === "conteudo" ? r.texto
        : campo === "referencia" ? r.referencia
          : [r.titulo, r.texto, r.referencia, r.topicoNome].join(" "),
  );
  return ts.every((t) => alvo.includes(t));
}

/** Título, ou o começo do texto quando não há (pensamentos). */
export const tituloDe = (r: Recurso) => r.titulo || trecho(r.texto, "", 70);

export type Ordem = "az" | "topico";
export const ORDENS: { valor: Ordem; rotulo: string }[] = [
  { valor: "az", rotulo: "Título (A–Z)" },
  { valor: "topico", rotulo: "Por tópico" },
];

export function ordenar(lista: Recurso[], ordem: Ordem): Recurso[] {
  const porTitulo = (a: Recurso, b: Recurso) => comparar(tituloDe(a), tituloDe(b));
  return lista.slice().sort(ordem === "topico" ? (a, b) => comparar(a.topicoNome, b.topicoNome) || porTitulo(a, b) : porTitulo);
}

/** Texto copiado/compartilhado: título, texto e fonte, como no site. */
export const textoParaCopiar = (r: Recurso) =>
  [r.titulo, r.texto, r.referencia ? `(${r.referencia})` : ""].filter(Boolean).join("\n\n");

/** Partes do texto com os termos marcados (destaque nos resultados). */
export function partesDestacadas(texto: string, q: string): { texto: string; destaque: boolean }[] {
  const ts = termos(q).filter((t) => t.length > 0);
  if (!texto || !ts.length) return [{ texto, destaque: false }];
  const base = fold(texto);
  const marcas = new Array<boolean>(texto.length).fill(false);
  for (const t of ts) {
    for (let i = base.indexOf(t); i >= 0; i = base.indexOf(t, i + 1)) for (let j = i; j < i + t.length; j++) marcas[j] = true;
  }
  const partes: { texto: string; destaque: boolean }[] = [];
  for (let i = 0; i < texto.length; i++) {
    const ultima = partes[partes.length - 1];
    if (ultima && ultima.destaque === marcas[i]) ultima.texto += texto[i];
    else partes.push({ texto: texto[i], destaque: marcas[i] });
  }
  return partes;
}
