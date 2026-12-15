/** GET /api/topicos (TopicoResponse). */
export interface Topico {
  uuid: string;
  nome: string;
  qtdIlustracoes: number;
  qtdExperiencias: number;
  qtdPensamentos: number;
  total: number;
}

export interface TopicoRequest {
  nome: string;
}
