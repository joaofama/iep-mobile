/**
 * Perfis da API (enum Perfil, serializado pelo nome). A API expõe o perfil pelo nome;
 * os uuids fixos da tabela iep.Perfil não trafegam no login.
 */
export const PERFIL = {
  Administrador: "Administrador",
  Editor: "Editor",
  Visitante: "Visitante",
} as const;
export type Perfil = (typeof PERFIL)[keyof typeof PERFIL];

export const PERFIS: readonly Perfil[] = [PERFIL.Administrador, PERFIL.Editor, PERFIL.Visitante];

/** Acesso somente por e-mail e senha. */
export interface LoginRequest {
  email: string;
  senha: string;
}

/** POST /api/auth/login. trocarSenha é opcional: a API atual ainda não envia (ausente = false). */
export interface LoginResponse {
  token: string;
  /** validade do token em segundos */
  expiresIn: number;
  uuid: string;
  nome: string;
  perfil: Perfil;
  trocarSenha?: boolean;
}

/**
 * Sessão guardada no aparelho (sem o token, que fica em chave própria). Serve só para
 * exibição e roteamento: a API revalida tudo pelo token.
 */
export interface Sessao {
  uuid: string;
  email: string;
  nome: string;
  perfil: Perfil;
  trocarSenha: boolean;
  /** ISO 8601 em UTC */
  expiraEmUtc: string;
}

export interface RegistrarRequest {
  nome: string;
  email: string;
  senha: string;
}
