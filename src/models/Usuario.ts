import type { Perfil } from "./Auth";

/** GET /api/usuarios/perfil — dados do usuário logado. */
export interface Usuario {
  uuid: string;
  nome: string;
  email: string;
  perfil: Perfil;
  congregacao: string | null;
  celular: string | null;
  fotoPerfilUrl: string | null;
  dataCriacao: string;
}

/** PUT /api/usuarios — nome e e-mail do usuário logado. */
export interface AtualizarPerfilRequest {
  nome: string;
  email: string;
}

/** PUT /api/usuarios/senha */
export interface AlterarSenhaRequest {
  senhaAtual: string;
  novaSenha: string;
}
