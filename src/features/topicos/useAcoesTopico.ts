import { useState } from "react";

import { fold } from "@/core/utils/texto";
import { useAcervo, useExcluirTopico, useGarantirTopico, useRenomearTopico } from "@/features/acervo/hooks";
import { notify, notifyErro } from "@/shared/feedback";

type Dialogo = { tipo: "criar" } | { tipo: "renomear"; uuid: string } | { tipo: "excluir"; uuid: string } | null;

/** Criar, renomear e excluir tópicos (somente Administrador; a API também exige). */
export function useAcoesTopico() {
  const acervo = useAcervo();
  const garantir = useGarantirTopico();
  const renomearM = useRenomearTopico();
  const excluirM = useExcluirTopico();
  const [dialogo, setDialogo] = useState<Dialogo>(null);

  const criar = async (nome: string) => {
    try {
      const { existia } = await garantir.mutateAsync(nome);
      notify(existia ? "Esse tópico já existe" : `Tópico “${nome}” criado`);
    } catch (e) {
      notifyErro(e);
      return false;
    }
  };

  const renomear = async (uuid: string, nome: string) => {
    if (acervo.topicos.some((t) => t.uuid !== uuid && fold(t.nome) === fold(nome))) {
      notify("Já existe um tópico com esse nome");
      return false;
    }
    try {
      await renomearM.mutateAsync({ uuid, nome });
      notify("Tópico renomeado");
    } catch (e) {
      notifyErro(e);
      return false;
    }
  };

  const excluir = async (uuid: string, moverPara?: string) => {
    try {
      await excluirM.mutateAsync({ uuid, moverPara });
      notify("Tópico excluído");
    } catch (e) {
      notifyErro(e);
      return false;
    }
  };

  return { dialogo, abrir: setDialogo, fechar: () => setDialogo(null), criar, renomear, excluir };
}
