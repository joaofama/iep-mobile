import { PERFIL, type Perfil } from "@/models/Auth";

/** Permissões por perfil (iguais às regras da API; a autorização real é sempre do back-end). */
export function permissoesDe(perfil: Perfil) {
  return {
    perfil,
    perfilLabel: perfil,
    /** menu Segurança (usuários), tópicos e qualquer registro */
    canAdmin: perfil === PERFIL.Administrador,
    /** incluir registros (o Editor altera/exclui só os que cadastrou) */
    canWrite: perfil === PERFIL.Administrador || perfil === PERFIL.Editor,
  };
}
