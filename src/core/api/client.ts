import { sessionStore } from "@/core/auth/sessionStore";
import { API_PAGE_SIZE_MAX, API_TIMEOUT_MS, API_URL } from "@/core/config/app";
import { ApiError, lerErrorResponse, MENSAGEM_SEM_CONEXAO, mensagemDoErro } from "@/core/utils/errors";
import type { PagedResult } from "@/models/Comum";

/**
 * Callback de sessão expirada (401 com token). O AuthProvider registra; o core nunca
 * importa o provider, para não inverter a dependência entre as camadas.
 */
let aoExpirarSessao: (() => void) | null = null;
export function definirAoExpirarSessao(fn: (() => void) | null) {
  aoExpirarSessao = fn;
}

/** Cliente HTTP único: todas as chamadas à API passam por aqui. */
export async function api<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = sessionStore.token();
  const headers: Record<string, string> = { Accept: "application/json", ...(options.headers as Record<string, string>) };
  // JSON por padrão; FormData (upload) deixa o fetch definir o multipart com o boundary
  if (options.body !== undefined && options.body !== null && !(options.body instanceof FormData)) headers["Content-Type"] ??= "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  // timeout próprio, respeitando também um signal externo (ex.: React Query cancelando)
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), API_TIMEOUT_MS);
  const externo = options.signal;
  const repassar = () => controle.abort();
  if (externo) {
    if (externo.aborted) controle.abort();
    else externo.addEventListener("abort", repassar);
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${endpoint}`, { ...options, headers, signal: controle.signal });
  } catch (e) {
    if (externo?.aborted) throw e; // cancelamento pedido por quem chamou
    throw new TypeError(MENSAGEM_SEM_CONEXAO);
  } finally {
    clearTimeout(timer);
    externo?.removeEventListener("abort", repassar);
  }

  const texto = await res.text();

  if (!res.ok) {
    if (res.status === 401 && token) aoExpirarSessao?.();
    let corpo: unknown = null;
    try {
      corpo = texto ? JSON.parse(texto) : null;
    } catch {
      corpo = null;
    }
    const envelope = lerErrorResponse(corpo, res.status);
    throw new ApiError(mensagemDoErro(envelope), res.status, envelope);
  }

  if (res.status === 204 || !texto) return {} as T;
  return JSON.parse(texto) as T;
}

/** RequestInit com o corpo serializado em JSON. */
export const json = (body: unknown, method = "POST"): RequestInit => ({ method, body: JSON.stringify(body) });

/** Percorre todas as páginas de uma lista (use só para listas pequenas). */
export async function fetchAll<T>(endpoint: string): Promise<T[]> {
  const sep = endpoint.includes("?") ? "&" : "?";
  const itens: T[] = [];
  for (let page = 1; ; page++) {
    const r = await api<PagedResult<T>>(`${endpoint}${sep}page=${page}&pageSize=${API_PAGE_SIZE_MAX}`);
    itens.push(...r.items);
    if (page >= r.totalPages || !r.items.length) return itens;
  }
}

/** { uri, headers } para imagens e downloads nativos que precisam do token. */
export function recursoAutenticado(endpoint: string) {
  const token = sessionStore.token();
  return {
    uri: /^https?:\/\//.test(endpoint) ? endpoint : `${API_URL}${endpoint}`,
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
  };
}
