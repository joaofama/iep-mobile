import { deveRepetir } from "@/core/query/queryClient";
import { ApiError, getErrorMessage, lerErrorResponse, MENSAGEM_SEM_CONEXAO } from "@/core/utils/errors";
import { emailValido, iniciais, normalizarEmail } from "@/core/utils/masks";
import { qs } from "@/core/utils/query";
import { senhaForte } from "@/core/utils/senha";
import { permissoesDe } from "@/features/perfil/regras";

describe("senhaForte (espelho da API: mínimo de 8)", () => {
  it.each([
    ["", "Informe a senha."],
    ["1234567", "A senha deve ter pelo menos 8 caracteres."],
    ["a".repeat(129), "A senha deve ter no máximo 128 caracteres."],
  ])("recusa %p", (senha, msg) => expect(senhaForte(senha)).toBe(msg));

  it.each(["mateus2414", "12345678", "a".repeat(128)])("aceita %p", (senha) => expect(senhaForte(senha)).toBeNull());
});

describe("e-mail", () => {
  it.each(["a@b.co", " editor@iep.com.br "])("válido: %p", (e) => expect(emailValido(e)).toBe(true));
  it.each(["", "sem-arroba", "a@b", "a b@c.com"])("inválido: %p", (e) => expect(emailValido(e)).toBe(false));
  it("normaliza", () => expect(normalizarEmail("  Editor@IEP.com.BR ")).toBe("editor@iep.com.br"));
});

describe("lerErrorResponse", () => {
  it("lê camelCase", () => {
    const r = lerErrorResponse({ status: 422, message: "Erro de validação.", errors: [{ field: "Nome", message: "Nome é obrigatório." }], traceId: "t1" }, 422);
    expect(r).toEqual({ status: 422, message: "Erro de validação.", errors: [{ field: "Nome", message: "Nome é obrigatório." }], traceId: "t1" });
  });

  it("lê PascalCase", () => {
    const r = lerErrorResponse({ Status: 400, Message: "Falhou", Errors: [{ Field: null, Message: "Motivo" }] }, 400);
    expect(r.message).toBe("Falhou");
    expect(r.errors).toEqual([{ field: null, message: "Motivo" }]);
  });

  it("lê o dicionário do ProblemDetails", () => {
    const r = lerErrorResponse({ title: "One or more validation errors occurred.", errors: { Email: ["Inválido"] } }, 400);
    expect(r.errors).toEqual([{ field: "Email", message: "Inválido" }]);
  });

  it("tolera corpo inválido com a mensagem padrão do status", () => {
    expect(lerErrorResponse("html de erro", 404).message).toBe("Registro não encontrado.");
    expect(lerErrorResponse(null, 403).message).toBe("Você não tem permissão para esta ação.");
    expect(lerErrorResponse(undefined, 500).errors).toEqual([]);
  });
});

describe("getErrorMessage", () => {
  it("ApiError, rede, Error e desconhecido", () => {
    const body = lerErrorResponse({ message: "Proibido" }, 403);
    expect(getErrorMessage(new ApiError("Proibido", 403, body))).toBe("Proibido");
    expect(getErrorMessage(new TypeError("x"))).toBe(MENSAGEM_SEM_CONEXAO);
    expect(getErrorMessage(new Error("Falhou"))).toBe("Falhou");
    expect(getErrorMessage(42, "padrão")).toBe("padrão");
  });
});

describe("qs", () => {
  it("ignora vazios e repete arrays", () => {
    expect(qs({ busca: "fé", topico: "", page: 1, x: null, y: undefined, tipos: ["Ilustracao", "Pensamento"] }))
      .toBe("?busca=f%C3%A9&page=1&tipos=Ilustracao&tipos=Pensamento");
    expect(qs({ a: "" })).toBe("");
  });
});

describe("outros", () => {
  it("iniciais", () => {
    expect(iniciais("João Fama")).toBe("JF");
    expect(iniciais("ana")).toBe("A");
    expect(iniciais("  ")).toBe("?");
  });

  it("não repete 4xx; repete rede/5xx até 2 vezes", () => {
    const body = lerErrorResponse(null, 404);
    expect(deveRepetir(0, new ApiError("x", 404, body))).toBe(false);
    expect(deveRepetir(0, new ApiError("x", 500, lerErrorResponse(null, 500)))).toBe(true);
    expect(deveRepetir(1, new TypeError("rede"))).toBe(true);
    expect(deveRepetir(2, new TypeError("rede"))).toBe(false);
  });

  it("permissões por perfil", () => {
    expect(permissoesDe("Administrador")).toMatchObject({ canAdmin: true, canWrite: true });
    expect(permissoesDe("Editor")).toMatchObject({ canAdmin: false, canWrite: true });
    expect(permissoesDe("Visitante")).toMatchObject({ canAdmin: false, canWrite: false });
  });
});
