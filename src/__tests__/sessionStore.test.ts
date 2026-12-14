import * as SecureStore from "expo-secure-store";

import { CHAVE_SESSAO, CHAVE_TOKEN, sessionStore } from "@/core/auth/sessionStore";
import type { Sessao } from "@/models/Auth";

const mockMemoria = new Map<string, string>();
jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(async (k: string) => mockMemoria.get(k) ?? null),
  setItemAsync: jest.fn(async (k: string, v: string) => { mockMemoria.set(k, v); }),
  deleteItemAsync: jest.fn(async (k: string) => { mockMemoria.delete(k); }),
}));

const sessao = (expiraEmMs: number): Sessao => ({
  uuid: "u-1", email: "editor@iep.com.br", nome: "Editor", perfil: "Editor", trocarSenha: false,
  expiraEmUtc: new Date(Date.now() + expiraEmMs).toISOString(),
});

beforeEach(async () => {
  mockMemoria.clear();
  await sessionStore.limpar();
  jest.clearAllMocks();
});

describe("sessionStore", () => {
  it("salva no SecureStore, mantém o token em memória e carrega a sessão válida", async () => {
    await sessionStore.salvar("tok", sessao(60_000));
    expect(sessionStore.token()).toBe("tok");
    expect(mockMemoria.get(CHAVE_TOKEN)).toBe("tok");

    await sessionStore.limpar();
    mockMemoria.set(CHAVE_TOKEN, "tok");
    mockMemoria.set(CHAVE_SESSAO, JSON.stringify(sessao(60_000)));

    await expect(sessionStore.carregar()).resolves.toMatchObject({ uuid: "u-1", perfil: "Editor" });
    expect(sessionStore.token()).toBe("tok");
  });

  it("descarta e limpa sessão expirada", async () => {
    mockMemoria.set(CHAVE_TOKEN, "tok");
    mockMemoria.set(CHAVE_SESSAO, JSON.stringify(sessao(-1000)));

    await expect(sessionStore.carregar()).resolves.toBeNull();
    expect(mockMemoria.size).toBe(0);
    expect(sessionStore.token()).toBeNull();
  });

  it("descarta sessão de formato antigo ou JSON inválido sem lançar", async () => {
    mockMemoria.set(CHAVE_TOKEN, "tok");
    mockMemoria.set(CHAVE_SESSAO, JSON.stringify({ uuid: "u-1", nome: "X", perfilUuid: "abc" }));
    await expect(sessionStore.carregar()).resolves.toBeNull();

    mockMemoria.set(CHAVE_TOKEN, "tok");
    mockMemoria.set(CHAVE_SESSAO, "{quebrado");
    await expect(sessionStore.carregar()).resolves.toBeNull();
    expect(SecureStore.deleteItemAsync).toHaveBeenCalled();
  });

  it("sem token devolve null", async () => {
    mockMemoria.set(CHAVE_SESSAO, JSON.stringify(sessao(60_000)));
    await expect(sessionStore.carregar()).resolves.toBeNull();
  });
});
