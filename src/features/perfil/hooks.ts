import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { qk } from "@/core/query/keys";
import { useAuth } from "@/features/auth/AuthProvider";
import { PERFIL } from "@/models/Auth";
import type { AlterarSenhaRequest, AtualizarPerfilRequest } from "@/models/Usuario";

import { perfilService } from "./api";
import { permissoesDe } from "./regras";

/** Dados do usuário logado (só busca com sessão). */
export function usePerfil() {
  const { sessao } = useAuth();
  return useQuery({
    queryKey: qk.perfil,
    queryFn: ({ signal }) => perfilService.get(signal),
    enabled: !!sessao,
  });
}

/**
 * O que o usuário pode fazer. Fonte: perfil da API; na falta, o da sessão;
 * sem nenhum dos dois, o mais restrito (Visitante).
 */
export function usePermissoes() {
  const { sessao } = useAuth();
  const { data } = usePerfil();
  return permissoesDe(data?.perfil ?? sessao?.perfil ?? PERFIL.Visitante, sessao?.uuid);
}

export function useAtualizarPerfil() {
  const qc = useQueryClient();
  const { atualizarSessao } = useAuth();
  return useMutation({
    mutationFn: (body: AtualizarPerfilRequest) => perfilService.update(body),
    onSuccess: async (_, body) => {
      await atualizarSessao({ nome: body.nome.trim(), email: body.email.trim().toLowerCase() });
      await qc.invalidateQueries({ queryKey: qk.perfil });
    },
  });
}

export function useAtualizarFoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: perfilService.atualizarFoto,
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.perfil }),
  });
}

/** Alterar a senha; libera o app quando era a troca obrigatória da senha provisória. */
export function useAlterarSenha() {
  const { atualizarSessao } = useAuth();
  return useMutation({
    mutationFn: (body: AlterarSenhaRequest) => perfilService.alterarSenha(body),
    onSuccess: () => atualizarSessao({ trocarSenha: false }),
  });
}
