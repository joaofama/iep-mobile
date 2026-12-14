import { api, definirAoExpirarSessao, fetchAll } from "@/core/api/client";
import { sessionStore } from "@/core/auth/sessionStore";
import { API_URL } from "@/core/config/app";
import { ApiError, MENSAGEM_SEM_CONEXAO } from "@/core/utils/errors";

jest.mock("expo-secure-store", () => ({ getItemAsync: jest.fn(), setItemAsync: jest.fn(), deleteItemAsync: jest.fn() }));

const resposta = (status: number, corpo?: unknown) =>
  ({ ok: status >= 200 && status < 300, status, text: async () => (corpo === undefined ? "" : JSON.stringify(corpo)) }) as Response;

const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  jest.spyOn(sessionStore, "token").mockReturnValue("tok-123");
  definirAoExpirarSessao(null);
});

describe("api", () => {
  it("envia o Bearer token e devolve o JSON", async () => {
    fetchMock.mockResolvedValue(resposta(200, { nome: "Ana" }));

    await expect(api<{ nome: string }>("/api/usuarios/perfil")).resolves.toEqual({ nome: "Ana" });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${API_URL}/api/usuarios/perfil`);
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer tok-123");
  });

  it("204 devolve objeto vazio", async () => {
    fetchMock.mockResolvedValue(resposta(204));
    await expect(api("/api/auth/recuperar-senha", { method: "POST", body: "{}" })).resolves.toEqual({});
  });

  it("422 usa a mensagem do primeiro campo e preenche ApiError.campos", async () => {
    fetchMock.mockResolvedValue(resposta(422, {
      success: false, status: 422, message: "Erro de validação.",
      errors: [{ field: "Email", message: "Email é obrigatório." }, { field: "Senha", message: "Senha é obrigatória." }],
    }));

    const erro = await api("/api/auth/login").catch((e: unknown) => e);

    expect(erro).toBeInstanceOf(ApiError);
    expect((erro as ApiError).message).toBe("Email é obrigatório.");
    expect((erro as ApiError).status).toBe(422);
    expect((erro as ApiError).campos).toEqual({ email: "Email é obrigatório.", senha: "Senha é obrigatória." });
  });

  it("400 de regra de negócio usa o motivo real da lista de erros", async () => {
    fetchMock.mockResolvedValue(resposta(400, {
      status: 400, message: "Erro de regra de negócio.", errors: [{ field: "", message: "E-mail ou senha inválidos!" }],
    }));
    await expect(api("/api/auth/login")).rejects.toThrow("E-mail ou senha inválidos!");
  });

  it("401 com token dispara o callback de expiração", async () => {
    const expirou = jest.fn();
    definirAoExpirarSessao(expirou);
    fetchMock.mockResolvedValue(resposta(401));

    await expect(api("/api/usuarios/perfil")).rejects.toBeInstanceOf(ApiError);
    expect(expirou).toHaveBeenCalledTimes(1);
  });

  it("401 sem token (ex.: login) não dispara a expiração", async () => {
    jest.spyOn(sessionStore, "token").mockReturnValue(null);
    const expirou = jest.fn();
    definirAoExpirarSessao(expirou);
    fetchMock.mockResolvedValue(resposta(401));

    await expect(api("/api/auth/login")).rejects.toBeInstanceOf(ApiError);
    expect(expirou).not.toHaveBeenCalled();
  });

  it("falha de rede vira mensagem de conexão", async () => {
    fetchMock.mockRejectedValue(new Error("Network request failed"));
    await expect(api("/api/usuarios/perfil")).rejects.toThrow(MENSAGEM_SEM_CONEXAO);
  });

  it("fetchAll percorre todas as páginas", async () => {
    fetchMock
      .mockResolvedValueOnce(resposta(200, { items: [1, 2], page: 1, pageSize: 2, totalItems: 3, totalPages: 2 }))
      .mockResolvedValueOnce(resposta(200, { items: [3], page: 2, pageSize: 2, totalItems: 3, totalPages: 2 }));

    await expect(fetchAll<number>("/api/topicos?busca=fe")).resolves.toEqual([1, 2, 3]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[1][0]).toBe(`${API_URL}/api/topicos?busca=fe&page=2&pageSize=100`);
  });
});
