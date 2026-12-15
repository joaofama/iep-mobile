import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";

import { qk } from "@/core/query/keys";
import { comparar, fold } from "@/core/utils/texto";
import { useAuth } from "@/features/auth/AuthProvider";
import type { Recurso, RecursoRequest, TipoRecurso } from "@/models/Recurso";
import type { Topico } from "@/models/Topico";

import { recursoService, topicoService } from "./api";

interface DadosAcervo {
  recursos: Recurso[];
  topicos: Topico[];
}

/**
 * Acervo inteiro em cache (como no site): carregado uma vez, filtrado no aparelho.
 * Gravações atualizam o cache na hora (sem recarregar tudo).
 */
export function useAcervo() {
  const { sessao } = useAuth();
  const q = useQuery({
    queryKey: qk.acervo,
    enabled: !!sessao,
    staleTime: 5 * 60_000,
    queryFn: async ({ signal }): Promise<DadosAcervo> => {
      const [recursos, topicos] = await Promise.all([recursoService.todos(signal), topicoService.todos(signal)]);
      return { recursos, topicos };
    },
  });

  return useMemo(() => {
    const recursos = q.data?.recursos ?? [];
    const topicos = q.data?.topicos ?? [];
    const porUuid = new Map(recursos.map((r) => [r.uuid, r]));
    const topicoPorUuid = new Map(topicos.map((t) => [t.uuid, t]));
    return {
      ...q,
      recursos,
      topicos,
      topicosOrdenados: topicos.slice().sort((a, b) => comparar(a.nome, b.nome)),
      recurso: (uuid: string) => porUuid.get(uuid),
      topico: (uuid: string) => topicoPorUuid.get(uuid),
      doTipo: (tipo: TipoRecurso) => recursos.filter((r) => r.tipo === tipo),
      contar: (pred: (r: Recurso) => boolean) => recursos.reduce((n, r) => n + (pred(r) ? 1 : 0), 0),
    };
  }, [q]);
}

function useAtualizarCache() {
  const qc = useQueryClient();
  return (fn: (d: DadosAcervo) => DadosAcervo) => qc.setQueryData<DadosAcervo>(qk.acervo, (d) => (d ? fn(d) : d));
}

/** Cria (sem uuid) ou atualiza um registro; devolve o registro gravado. */
export function useSalvarRecurso() {
  const atualizar = useAtualizarCache();
  const qc = useQueryClient();
  const { sessao } = useAuth();
  return useMutation({
    mutationFn: async ({ dados, uuid }: { dados: RecursoRequest; uuid?: string }): Promise<Recurso> => {
      if (uuid) await recursoService.atualizar(uuid, dados);
      const novo = uuid ?? (await recursoService.criar(dados)).uuid;
      const atual = qc.getQueryData<DadosAcervo>(qk.acervo);
      return {
        uuid: novo,
        tipo: dados.tipo,
        topicoUuid: dados.topicoUuid,
        topicoNome: atual?.topicos.find((t) => t.uuid === dados.topicoUuid)?.nome ?? "",
        titulo: dados.titulo?.trim() || null,
        referencia: dados.referencia?.trim() || null,
        texto: dados.texto.trim(),
        // a API grava o usuário logado como autor; na edição o autor não muda
        usuarioCriacaoUuid: uuid ? atual?.recursos.find((r) => r.uuid === uuid)?.usuarioCriacaoUuid ?? null : sessao?.uuid ?? null,
      };
    },
    onSuccess: (salvo, { uuid }) =>
      atualizar((d) => ({
        ...d,
        recursos: uuid ? d.recursos.map((r) => (r.uuid === uuid ? salvo : r)) : [salvo, ...d.recursos],
      })),
  });
}

export function useExcluirRecurso() {
  const atualizar = useAtualizarCache();
  return useMutation({
    mutationFn: (r: Recurso) => recursoService.excluir(r.uuid),
    onSuccess: (_, r) => atualizar((d) => ({ ...d, recursos: d.recursos.filter((x) => x.uuid !== r.uuid) })),
  });
}

/** Tópico existente com o mesmo nome (sem acento/maiúscula) ou um novo. */
export function useGarantirTopico() {
  const atualizar = useAtualizarCache();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (nome: string): Promise<{ topico: Topico; existia: boolean }> => {
      const n = nome.trim();
      const existente = qc.getQueryData<DadosAcervo>(qk.acervo)?.topicos.find((t) => fold(t.nome) === fold(n));
      if (existente) return { topico: existente, existia: true };
      const { uuid } = await topicoService.criar({ nome: n });
      return { topico: { uuid, nome: n, qtdIlustracoes: 0, qtdExperiencias: 0, qtdPensamentos: 0, total: 0 }, existia: false };
    },
    onSuccess: ({ topico, existia }) => {
      if (!existia) atualizar((d) => ({ ...d, topicos: [...d.topicos, topico] }));
    },
  });
}

export function useRenomearTopico() {
  const atualizar = useAtualizarCache();
  return useMutation({
    mutationFn: ({ uuid, nome }: { uuid: string; nome: string }) => topicoService.renomear(uuid, { nome: nome.trim() }),
    onSuccess: (_, { uuid, nome }) => {
      const n = nome.trim();
      atualizar((d) => ({
        topicos: d.topicos.map((t) => (t.uuid === uuid ? { ...t, nome: n } : t)),
        recursos: d.recursos.map((r) => (r.topicoUuid === uuid ? { ...r, topicoNome: n } : r)),
      }));
    },
  });
}

/** Exclui o tópico; com registros, eles vão para "moverPara" na mesma operação. */
export function useExcluirTopico() {
  const atualizar = useAtualizarCache();
  return useMutation({
    mutationFn: ({ uuid, moverPara }: { uuid: string; moverPara?: string }) => topicoService.excluir(uuid, moverPara),
    onSuccess: (_, { uuid, moverPara }) =>
      atualizar((d) => {
        const destino = d.topicos.find((t) => t.uuid === moverPara);
        return {
          topicos: d.topicos.filter((t) => t.uuid !== uuid),
          recursos: destino
            ? d.recursos.map((r) => (r.topicoUuid === uuid ? { ...r, topicoUuid: destino.uuid, topicoNome: destino.nome } : r))
            : d.recursos,
        };
      }),
  });
}
