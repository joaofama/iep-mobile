import { api, json } from "@/core/api/client";
import { API_PAGE_SIZE_MAX } from "@/core/config/app";
import { qs } from "@/core/utils/query";
import type { PagedResult, UuidResponse } from "@/models/Comum";
import type { UsuarioGestao, UsuarioGestaoRequest } from "@/models/Usuario";

/** Gestão de usuários (somente Administrador; a API responde 403 aos demais). */
export const usuarioService = {
  async todos(signal?: AbortSignal): Promise<UsuarioGestao[]> {
    const itens: UsuarioGestao[] = [];
    for (let page = 1; ; page++) {
      const r = await api<PagedResult<UsuarioGestao>>(`/api/usuarios/gestao${qs({ page, pageSize: API_PAGE_SIZE_MAX })}`, { signal });
      itens.push(...r.items);
      if (page >= r.totalPages || !r.items.length) return itens;
    }
  },
  criar: (body: UsuarioGestaoRequest) => api<UuidResponse>("/api/usuarios", json(body)),
  atualizar: (uuid: string, body: UsuarioGestaoRequest) => api<void>(`/api/usuarios/${uuid}`, json(body, "PUT")),
  excluir: (uuid: string) => api<void>(`/api/usuarios/${uuid}`, { method: "DELETE" }),
};
