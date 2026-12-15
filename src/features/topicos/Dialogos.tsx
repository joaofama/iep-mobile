import { useAcervo } from "@/features/acervo/hooks";

import { DialogoExcluirTopico, DialogoNome } from "./DialogoTopico";
import type { useAcoesTopico } from "./useAcoesTopico";

/** Renderiza o diálogo de tópico aberto (criar, renomear ou excluir). */
export function DialogosTopico({ acoes, aoExcluir }: { acoes: ReturnType<typeof useAcoesTopico>; aoExcluir?: () => void }) {
  const acervo = useAcervo();
  const d = acoes.dialogo;
  if (!d) return null;
  if (d.tipo === "criar") {
    return <DialogoNome visivel titulo="Novo tópico" rotuloBotao="Criar" onSalvar={acoes.criar} onFechar={acoes.fechar} />;
  }
  const t = acervo.topico(d.uuid);
  if (!t) return null;
  if (d.tipo === "renomear") {
    return <DialogoNome visivel titulo="Renomear tópico" inicial={t.nome} onSalvar={(nome) => acoes.renomear(t.uuid, nome)} onFechar={acoes.fechar} />;
  }
  return (
    <DialogoExcluirTopico
      visivel
      nome={t.nome}
      qtd={acervo.contar((r) => r.topicoUuid === t.uuid)}
      outros={acervo.topicosOrdenados.filter((o) => o.uuid !== t.uuid)}
      onConfirmar={async (destino) => {
        const r = await acoes.excluir(t.uuid, destino);
        if (r !== false) aoExcluir?.();
        return r;
      }}
      onFechar={acoes.fechar}
    />
  );
}
