import * as SecureStore from "expo-secure-store";

import { PERFIS, type Sessao } from "@/models/Auth";

/** Chaves no SecureStore (Keystore no Android / Keychain no iOS). */
export const CHAVE_TOKEN = "iep.token";
export const CHAVE_SESSAO = "iep.sessao";

/** Token em memória: o cliente HTTP lê de forma síncrona a cada requisição. */
let tokenAtual: string | null = null;

function sessaoValida(s: unknown): s is Sessao {
  if (!s || typeof s !== "object") return false;
  const o = s as Record<string, unknown>;
  return (
    typeof o.uuid === "string" && !!o.uuid &&
    typeof o.email === "string" &&
    typeof o.nome === "string" &&
    typeof o.perfil === "string" && (PERFIS as readonly string[]).includes(o.perfil) &&
    typeof o.trocarSenha === "boolean" &&
    typeof o.expiraEmUtc === "string" && !Number.isNaN(Date.parse(o.expiraEmUtc))
  );
}

export const expirada = (s: Sessao, agora = Date.now()) => Date.parse(s.expiraEmUtc) <= agora;

export const sessionStore = {
  /** Token atual (síncrono, da memória). */
  token: () => tokenAtual,

  /**
   * Lê a sessão gravada. Descarta (e limpa) sessão inválida, de formato antigo ou expirada.
   * Nunca lança: em qualquer erro limpa e devolve null.
   */
  async carregar(): Promise<Sessao | null> {
    try {
      const [token, bruto] = await Promise.all([
        SecureStore.getItemAsync(CHAVE_TOKEN),
        SecureStore.getItemAsync(CHAVE_SESSAO),
      ]);
      if (!token || !bruto) {
        if (token || bruto) await sessionStore.limpar();
        return null;
      }
      const sessao: unknown = JSON.parse(bruto);
      if (!sessaoValida(sessao) || expirada(sessao)) {
        await sessionStore.limpar();
        return null;
      }
      tokenAtual = token;
      return sessao;
    } catch {
      await sessionStore.limpar().catch(() => undefined);
      return null;
    }
  },

  async salvar(token: string, sessao: Sessao) {
    tokenAtual = token;
    await Promise.all([
      SecureStore.setItemAsync(CHAVE_TOKEN, token),
      SecureStore.setItemAsync(CHAVE_SESSAO, JSON.stringify(sessao)),
    ]);
  },

  /** Regrava só os dados de exibição (ex.: nome alterado, senha trocada). */
  async atualizar(sessao: Sessao) {
    await SecureStore.setItemAsync(CHAVE_SESSAO, JSON.stringify(sessao));
  },

  async limpar() {
    tokenAtual = null;
    await Promise.all([SecureStore.deleteItemAsync(CHAVE_TOKEN), SecureStore.deleteItemAsync(CHAVE_SESSAO)]);
  },
};
