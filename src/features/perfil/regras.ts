import { PERFIL, type Perfil } from "@/models/Auth";

/** O mínimo de um registro para decidir se o usuário pode alterá-lo. */
interface ComAutor {
  usuarioCriacaoUuid: string | null;
}

/**
 * Permissões por perfil (iguais às da API, que é quem autoriza de fato — 403):
 *   Visitante ...... só consulta
 *   Editor ......... inclui registros; altera/exclui só os que cadastrou; tópicos, só consulta
 *   Administrador .. tudo: qualquer registro, tópicos e Segurança (usuários)
 */
export function permissoesDe(perfil: Perfil, usuarioUuid?: string | null) {
  const admin = perfil === PERFIL.Administrador;
  const editor = perfil === PERFIL.Editor;
  return {
    perfil,
    perfilLabel: perfil,
    canAdmin: admin,
    canWrite: admin || editor,
    podeIncluir: admin || editor,
    podeGerenciarTopicos: admin,
    podeAlterar: (r: ComAutor) => admin || (editor && !!usuarioUuid && r.usuarioCriacaoUuid === usuarioUuid),
  };
}
