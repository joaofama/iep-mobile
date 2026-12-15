import { emailValido } from "@/core/utils/masks";
import { SENHA_MIN } from "@/core/utils/senha";
import type { Perfil } from "@/models/Auth";
import type { UsuarioGestao } from "@/models/Usuario";

export const PERFIL_DESC: Record<Perfil, { desc: string; plural: string }> = {
  Administrador: { desc: "Tudo, inclusive gerenciar usuários", plural: "Administradores" },
  Editor: { desc: "Cadastra registros e altera os próprios", plural: "Editores" },
  Visitante: { desc: "Apenas consulta", plural: "Visitantes" },
};

export interface DadosUsuarioForm {
  nome: string;
  email: string;
  celular: string;
  senha: string;
  senha2: string;
}

/** Validações do formulário de usuário (as mesmas do site; a API revalida). */
export function validarUsuario(d: DadosUsuarioForm, edicao: boolean, todos: UsuarioGestao[], uuid?: string) {
  const e: Partial<Record<keyof DadosUsuarioForm, string>> = {};
  const email = d.email.trim().toLowerCase();
  const digitos = d.celular.replace(/\D/g, "");
  if (!d.nome.trim()) e.nome = "Informe o nome.";
  else if (d.nome.trim().length < 2) e.nome = "Nome muito curto.";
  if (!email) e.email = "Informe o e-mail.";
  else if (!emailValido(email)) e.email = "E-mail inválido.";
  else if (todos.some((u) => u.email.toLowerCase() === email && u.uuid !== uuid)) e.email = "Já existe um usuário com este e-mail.";
  if (digitos && digitos.length < 10) e.celular = "Informe DDD e número (10 ou 11 dígitos).";
  if (!edicao && !d.senha) e.senha = "Informe a senha.";
  else if (d.senha && d.senha.length < SENHA_MIN) e.senha = `Use pelo menos ${SENHA_MIN} caracteres.`;
  if (d.senha && d.senha !== d.senha2) e.senha2 = "As senhas não conferem.";
  return e;
}

/** Pode excluir? Nunca a si mesmo nem o último administrador ativo. */
export function motivoParaNaoExcluir(u: UsuarioGestao, meuUuid: string | undefined, todos: UsuarioGestao[]): string | null {
  if (u.uuid === meuUuid) return "Você não pode excluir o seu próprio usuário.";
  const adminsAtivos = todos.filter((x) => x.ativo && x.perfil === "Administrador").length;
  if (u.perfil === "Administrador" && u.ativo && adminsAtivos <= 1) return "É preciso manter pelo menos um administrador ativo.";
  return null;
}
