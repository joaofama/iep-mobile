import { api, json } from "@/core/api/client";
import type { AlterarSenhaRequest, AtualizarPerfilRequest, Usuario } from "@/models/Usuario";

/** Usuário logado (UsuariosController, rotas do próprio usuário). */
export const perfilService = {
  get: (signal?: AbortSignal) => api<Usuario>("/api/usuarios/perfil", { signal }),
  update: (body: AtualizarPerfilRequest) => api<void>("/api/usuarios", json(body, "PUT")),
  alterarSenha: (body: AlterarSenhaRequest) => api<void>("/api/usuarios/senha", json(body, "PUT")),

  /** Foto do perfil (multipart, campo "Foto"; JPG ou PNG até 2 MB). */
  atualizarFoto: (arquivo: { uri: string; nome: string; tipo: string }) => {
    const form = new FormData();
    // React Native aceita { uri, name, type } como arquivo no FormData
    form.append("Foto", { uri: arquivo.uri, name: arquivo.nome, type: arquivo.tipo } as unknown as Blob);
    return api<void>("/api/usuarios/perfil/foto", { method: "POST", body: form });
  },
};
