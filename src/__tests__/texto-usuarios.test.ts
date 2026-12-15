import { dataUtc, fmtCelular, fmtRelativo, fold, plural, trecho } from "@/core/utils/texto";
import { motivoParaNaoExcluir, validarUsuario } from "@/features/usuarios/regras";
import type { UsuarioGestao } from "@/models/Usuario";

describe("texto", () => {
  it("fold remove acentos e preserva o tamanho (para destacar)", () => {
    expect(fold("Oração Ç")).toBe("oracao c");
    expect(fold("Oração").length).toBe("Oração".length);
  });

  it("trecho começa perto do termo e corta no tamanho", () => {
    const t = "x ".repeat(100) + "alvo no meio " + "y ".repeat(200);
    const r = trecho(t, "alvo", 120);
    expect(r.startsWith("…")).toBe(true);
    expect(r).toContain("alvo");
    expect(r.length).toBeLessThanOrEqual(121);
  });

  it("plural e celular", () => {
    expect(plural(1, "registro", "registros")).toBe("1 registro");
    expect(plural(1234, "registro", "registros")).toMatch(/^1[.  ]?234 registros$/);
    expect(fmtCelular("11987654321")).toBe("(11) 98765-4321");
    expect(fmtCelular("1134567890")).toBe("(11) 3456-7890");
    expect(fmtCelular("")).toBe("");
  });

  it("datas da API sem fuso são UTC", () => {
    expect(dataUtc("2026-12-14T22:00:00")?.toISOString()).toBe("2026-12-14T22:00:00.000Z");
    expect(dataUtc(null)).toBeNull();
    const agora = Date.parse("2026-12-14T22:10:00Z");
    expect(fmtRelativo("2026-12-14T22:05:00", agora)).toBe("há 5 min");
    expect(fmtRelativo("2026-12-12T22:10:00", agora)).toBe("há 2 dias");
  });
});

const U = (p: Partial<UsuarioGestao>): UsuarioGestao => ({
  uuid: "u", nome: "Nome", email: "a@b.co", perfil: "Visitante", congregacao: null, celular: null,
  observacoes: null, ativo: true, dataCriacao: "2026-01-01T00:00:00", ultimoAcesso: null, ...p,
});

describe("usuários", () => {
  const todos = [U({ uuid: "adm", perfil: "Administrador", email: "adm@iep.com.br" }), U({ uuid: "ed", perfil: "Editor", email: "editor@iep.com.br" })];

  it("valida o formulário como o site", () => {
    const base = { nome: "Ana", email: "ana@iep.com.br", celular: "", senha: "12345678", senha2: "12345678" };
    expect(validarUsuario(base, false, todos)).toEqual({});
    expect(validarUsuario({ ...base, email: "EDITOR@iep.com.br" }, false, todos).email).toBe("Já existe um usuário com este e-mail.");
    expect(validarUsuario({ ...base, email: "editor@iep.com.br" }, true, todos, "ed").email).toBeUndefined();
    expect(validarUsuario({ ...base, celular: "11999" }, false, todos).celular).toBeDefined();
    expect(validarUsuario({ ...base, senha: "" }, false, todos).senha).toBe("Informe a senha.");
    expect(validarUsuario({ ...base, senha: "", senha2: "" }, true, todos, "ed")).toEqual({});
    expect(validarUsuario({ ...base, senha2: "outra123" }, false, todos).senha2).toBe("As senhas não conferem.");
  });

  it("não exclui a si mesmo nem o último administrador ativo", () => {
    expect(motivoParaNaoExcluir(todos[1], "ed", todos)).toMatch(/próprio/);
    expect(motivoParaNaoExcluir(todos[0], "ed", todos)).toMatch(/administrador ativo/);
    expect(motivoParaNaoExcluir(todos[1], "adm", todos)).toBeNull();
  });
});
