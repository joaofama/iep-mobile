/** Constantes do produto e da API (um único lugar para ajustar). */

export const PRODUTO = "IEP";
export const PRODUTO_NOME = "Ilustrações, Experiências & Pensamentos";

/**
 * URL base da API, sem barra final. Vem de EXPO_PUBLIC_API_URL (.env / .env.local),
 * que é embutida no binário: nunca use variáveis EXPO_PUBLIC_* para segredos.
 */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "https://ilustracoes-api.tryasp.net").replace(/\/+$/, "");

export const LOCALE = "pt-BR";
export const FUSO = "America/Sao_Paulo";

/** Limite de pageSize aceito pelo back-end (BaseController.PageSizeMaximo). */
export const API_PAGE_SIZE_MAX = 100;
/** Itens por página nas listas infinitas. */
export const LIST_PAGE_SIZE = 30;
/** Espera antes de disparar a busca enquanto o usuário digita. */
export const SEARCH_DEBOUNCE_MS = 350;
/** Tempo máximo de uma requisição. */
export const API_TIMEOUT_MS = 30_000;
