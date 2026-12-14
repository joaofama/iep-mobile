/** Página da API (PagedResponse<T>). */
export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

/** Resposta de criação ({ uuid }). */
export interface UuidResponse {
  uuid: string;
}

export interface ParametrosPagina {
  page: number;
  pageSize: number;
}
