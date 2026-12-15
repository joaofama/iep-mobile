import { nomeArquivoSeguro } from "@/features/acervo/nomeArquivo";
import { casa, ordenar, partesDestacadas, textoParaCopiar, tituloDe } from "@/features/acervo/regras";
import { permissoesDe } from "@/features/perfil/regras";
import type { Recurso } from "@/models/Recurso";

const R = (p: Partial<Recurso>): Recurso => ({
  uuid: p.uuid ?? Math.random().toString(36).slice(2), tipo: "Ilustracao", topicoUuid: "t1", topicoNome: "Oração",
  titulo: null, referencia: null, texto: "", usuarioCriacaoUuid: null, ...p,
});

describe("busca (casa)", () => {
  const r = R({ titulo: "A Abelha Produz o Mel", texto: "Coleta o néctar de muitas flores", referencia: "w93 15/8 p. 15", topicoNome: "Qualidades Cristãs" });

  it("exige todas as palavras, sem acento nem maiúscula", () => {
    expect(casa(r, "abelha NECTAR")).toBe(true);
    expect(casa(r, "abelha leao")).toBe(false);
    expect(casa(r, "")).toBe(true);
  });

  it("procura no campo escolhido", () => {
    expect(casa(r, "nectar", "titulo")).toBe(false);
    expect(casa(r, "nectar", "conteudo")).toBe(true);
    expect(casa(r, "w93", "referencia")).toBe(true);
    expect(casa(r, "cristas")).toBe(true); // tópico entra em "todos os campos"
    expect(casa(r, "cristas", "conteudo")).toBe(false);
  });
});

describe("ordenação e título", () => {
  it("pensamento sem título usa o começo do texto", () => {
    expect(tituloDe(R({ tipo: "Pensamento", texto: "  A arte de ensinar   é simplificar " }))).toBe("A arte de ensinar é simplificar");
  });

  it("A–Z respeita acentos (pt-BR) e por tópico agrupa", () => {
    const l = [R({ titulo: "Bússola", topicoNome: "Zelo" }), R({ titulo: "Abelha", topicoNome: "Zelo" }), R({ titulo: "Âncora", topicoNome: "Amor" })];
    expect(ordenar(l, "az").map((x) => x.titulo)).toEqual(["Abelha", "Âncora", "Bússola"]);
    expect(ordenar(l, "topico").map((x) => x.titulo)).toEqual(["Âncora", "Abelha", "Bússola"]);
  });
});

describe("destaque e cópia", () => {
  it("marca os termos preservando o texto original", () => {
    const partes = partesDestacadas("Oração e coração", "oracao");
    expect(partes.map((p) => p.texto).join("")).toBe("Oração e coração");
    expect(partes.filter((p) => p.destaque).map((p) => p.texto)).toEqual(["Oração", "oração"]);
  });

  it("copia título, texto e fonte como no site", () => {
    expect(textoParaCopiar(R({ titulo: "T", texto: "Texto", referencia: "w93" }))).toBe("T\n\nTexto\n\n(w93)");
    expect(textoParaCopiar(R({ texto: "Só texto" }))).toBe("Só texto");
  });
});

describe("permissões", () => {
  const meu = R({ usuarioCriacaoUuid: "eu" });
  const deOutro = R({ usuarioCriacaoUuid: "outro" });
  const semAutor = R({ usuarioCriacaoUuid: null });

  it("Administrador altera tudo e gerencia tópicos", () => {
    const p = permissoesDe("Administrador", "eu");
    expect([p.podeAlterar(meu), p.podeAlterar(deOutro), p.podeAlterar(semAutor)]).toEqual([true, true, true]);
    expect(p.podeGerenciarTopicos && p.podeIncluir && p.canAdmin).toBe(true);
  });

  it("Editor inclui e altera só os seus; tópicos só consulta", () => {
    const p = permissoesDe("Editor", "eu");
    expect([p.podeAlterar(meu), p.podeAlterar(deOutro), p.podeAlterar(semAutor)]).toEqual([true, false, false]);
    expect(p.podeIncluir).toBe(true);
    expect(p.podeGerenciarTopicos || p.canAdmin).toBe(false);
  });

  it("Visitante só consulta", () => {
    const p = permissoesDe("Visitante", "eu");
    expect(p.podeIncluir || p.podeAlterar(meu) || p.podeGerenciarTopicos || p.canAdmin).toBe(false);
  });
});

describe("nome do arquivo PDF", () => {
  it.each([
    ["IEP - Ilustração - A bússola", "IEP - Ilustração - A bússola.pdf"],
    ["IEP - Pensamento - “A fé: sem obras?”", "IEP - Pensamento - A fé sem obras.pdf"],
    ["relatorio.PDF", "relatorio.pdf"],
    ["***", "IEP.pdf"],
  ])("%p -> %p", (entrada, saida) => expect(nomeArquivoSeguro(entrada)).toBe(saida));
});
