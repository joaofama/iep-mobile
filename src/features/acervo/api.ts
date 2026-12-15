import { api, json } from "@/core/api/client";
import { API_PAGE_SIZE_MAX } from "@/core/config/app";
import { qs } from "@/core/utils/query";
import type { PagedResult, UuidResponse } from "@/models/Comum";
import type { ExportarPdfParams, Recurso, RecursoRequest } from "@/models/Recurso";
import type { Topico, TopicoRequest } from "@/models/Topico";

/** Busca todas as páginas: a 1ª diz quantas faltam e as demais vão em paralelo. */
async function todasAsPaginas<T>(buscar: (page: number) => Promise<PagedResult<T>>): Promise<T[]> {
  const primeira = await buscar(1);
  const resto = await Promise.all(Array.from({ length: Math.max(0, primeira.totalPages - 1) }, (_, i) => buscar(i + 2)));
  return [primeira, ...resto].flatMap((p) => p.items);
}

export const recursoService = {
  todos: (signal?: AbortSignal) =>
    todasAsPaginas((page) => api<PagedResult<Recurso>>(`/api/recursos${qs({ page, pageSize: API_PAGE_SIZE_MAX })}`, { signal })),
  criar: (body: RecursoRequest) => api<UuidResponse>("/api/recursos", json(body)),
  atualizar: (uuid: string, body: RecursoRequest) => api<void>(`/api/recursos/${uuid}`, json(body, "PUT")),
  excluir: (uuid: string) => api<void>(`/api/recursos/${uuid}`, { method: "DELETE" }),
  /** caminhos dos PDFs (baixados com o token por baixarPdf) */
  pdfDoRecurso: (uuid: string) => `/api/recursos/${uuid}/pdf`,
  pdfDoAcervo: (p: ExportarPdfParams) => `/api/recursos/exportar/pdf${qs({ ...p })}`,
};

export const topicoService = {
  todos: (signal?: AbortSignal) =>
    todasAsPaginas((page) => api<PagedResult<Topico>>(`/api/topicos${qs({ page, pageSize: API_PAGE_SIZE_MAX })}`, { signal })),
  criar: (body: TopicoRequest) => api<UuidResponse>("/api/topicos", json(body)),
  renomear: (uuid: string, body: TopicoRequest) => api<void>(`/api/topicos/${uuid}`, json(body, "PUT")),
  /** com registros, informe o tópico que vai recebê-los */
  excluir: (uuid: string, moverPara?: string) => api<void>(`/api/topicos/${uuid}${qs({ moverPara })}`, { method: "DELETE" }),
};
