/**
 * Política de senha — espelho da API (RegrasValidacao.SenhaUsuario: obrigatória, mínimo
 * de 8 caracteres). A API sempre revalida; aqui é só para avisar antes de enviar.
 */
export const SENHA_MIN = 8;
export const SENHA_MAX = 128;

/** Mensagem de erro da senha, ou null quando ela atende à política. */
export function senhaForte(senha: string): string | null {
  if (!senha) return "Informe a senha.";
  if (senha.length < SENHA_MIN) return `A senha deve ter pelo menos ${SENHA_MIN} caracteres.`;
  if (senha.length > SENHA_MAX) return `A senha deve ter no máximo ${SENHA_MAX} caracteres.`;
  return null;
}
