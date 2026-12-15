/** Tipos de recurso (enum TipoRecurso da API, pelo nome). */
export type TipoRecurso = "Ilustracao" | "Experiencia" | "Pensamento";
export const TIPOS: readonly TipoRecurso[] = ["Ilustracao", "Experiencia", "Pensamento"];

/** GET /api/recursos (RecursoResponse). */
export interface Recurso {
  uuid: string;
  tipo: TipoRecurso;
  topicoUuid: string;
  topicoNome: string;
  titulo: string | null;
  referencia: string | null;
  texto: string;
  /** quem cadastrou (o Editor altera/exclui só os seus); null = sem autor conhecido */
  usuarioCriacaoUuid: string | null;
}

/** POST/PUT /api/recursos */
export interface RecursoRequest {
  tipo: TipoRecurso;
  topicoUuid: string;
  titulo: string | null;
  referencia: string | null;
  texto: string;
}

/** Filtros do GET /api/recursos/exportar/pdf */
export interface ExportarPdfParams {
  tipos: TipoRecurso[];
  topico?: string;
  ordem: "Topico" | "Titulo";
  capa: boolean;
  quebraPagina: boolean;
}
