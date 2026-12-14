import { api, json } from "@/core/api/client";
import type { AlterarSenhaRequest, AtualizarPerfilRequest, Usuario } from "@/models/Usuario";

/** Usuário logado (UsuariosController, rotas do próprio usuário). */
export const perfilService = {
  get: (signal?: AbortSignal) => api<Usuario>("/api/usuarios/perfil", { signal }),
  update: (body: AtualizarPerfilRequest) => api<void>("/api/usuarios", json(body, "PUT")),
  alterarSenha: (body: AlterarSenhaRequest) => api<void>("/api/usuarios/senha", json(body, "PUT")),
};
