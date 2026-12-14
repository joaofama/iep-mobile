import { api, json } from "@/core/api/client";
import type { LoginRequest, LoginResponse, RegistrarRequest } from "@/models/Auth";

/** Endpoints públicos de acesso (AuthController). */
export const authService = {
  login: (body: LoginRequest) => api<LoginResponse>("/api/auth/login", json(body)),

  /** A API gera uma senha temporária e envia por e-mail; responde 204 mesmo se o e-mail não existir. */
  recuperarSenha: (email: string) => api<void>("/api/auth/recuperar-senha", json({ email })),

  /** Autocadastro (entra como Visitante). */
  registrar: (body: RegistrarRequest) => api<{ id: string }>("/api/auth/registrar", json(body)),
};
