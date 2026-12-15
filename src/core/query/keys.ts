/**
 * Chaves de cache: uma raiz por recurso. Invalidar a raiz recarrega listas e detalhes
 * (ex.: invalidateQueries({ queryKey: qk.recursos }) pega ["recursos", "lista", ...]).
 */
export const qk = {
  perfil: ["perfil"] as const,
  /** recursos + tópicos (carregados juntos, filtrados no aparelho) */
  acervo: ["acervo"] as const,
  usuarios: ["usuarios"] as const,
};
