/**
 * Chaves de cache: uma raiz por recurso. Invalidar a raiz recarrega listas e detalhes
 * (ex.: invalidateQueries({ queryKey: qk.recursos }) pega ["recursos", "lista", ...]).
 */
export const qk = {
  perfil: ["perfil"] as const,
  recursos: ["recursos"] as const,
  topicos: ["topicos"] as const,
};
