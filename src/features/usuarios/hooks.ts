import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { qk } from "@/core/query/keys";
import { useAuth } from "@/features/auth/AuthProvider";
import type { UsuarioGestao, UsuarioGestaoRequest } from "@/models/Usuario";

import { usuarioService } from "./api";

export function useUsuarios() {
  return useQuery({ queryKey: qk.usuarios, queryFn: ({ signal }) => usuarioService.todos(signal) });
}

export function useSalvarUsuario() {
  const qc = useQueryClient();
  const { sessao, atualizarSessao } = useAuth();
  return useMutation({
    mutationFn: async ({ dados, uuid }: { dados: UsuarioGestaoRequest; uuid?: string }) => {
      if (uuid) await usuarioService.atualizar(uuid, dados);
      else await usuarioService.criar(dados);
    },
    onSuccess: async (_, { dados, uuid }) => {
      if (uuid && uuid === sessao?.uuid) await atualizarSessao({ nome: dados.nome, email: dados.email });
      await qc.invalidateQueries({ queryKey: qk.usuarios });
      if (uuid === sessao?.uuid) await qc.invalidateQueries({ queryKey: qk.perfil });
    },
  });
}

export function useExcluirUsuario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (u: UsuarioGestao) => usuarioService.excluir(u.uuid),
    onSuccess: (_, u) => qc.setQueryData<UsuarioGestao[]>(qk.usuarios, (l) => l?.filter((x) => x.uuid !== u.uuid)),
  });
}
