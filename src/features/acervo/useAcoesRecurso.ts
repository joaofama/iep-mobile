import * as Clipboard from "expo-clipboard";
import { router } from "expo-router";
import { Share } from "react-native";

import { getErrorMessage } from "@/core/utils/errors";
import type { Recurso } from "@/models/Recurso";
import { confirmar, notify, notifyErro } from "@/shared/feedback";
import { useSnackbar } from "@/shared/Snackbar";

import { recursoService } from "./api";
import { useExcluirRecurso, useSalvarRecurso } from "./hooks";
import { definirSequencia } from "./navegacao";
import { baixarECompartilharPdf } from "./pdf";
import { textoParaCopiar, tituloDe } from "./regras";
import { TIPO } from "./tipos";

/** Ações sobre um registro, iguais às do site (abrir, copiar, editar, PDF, excluir com desfazer). */
export function useAcoesRecurso() {
  const excluirM = useExcluirRecurso();
  const salvarM = useSalvarRecurso();
  const aviso = useSnackbar();

  return {
    abrir: (r: Recurso, ids?: string[]) => {
      definirSequencia(ids && ids.includes(r.uuid) ? ids : [r.uuid]);
      router.push({ pathname: "/recurso/[uuid]", params: { uuid: r.uuid } });
    },
    novo: (opcoes: { tipo?: string; topico?: string } = {}) =>
      router.push({ pathname: "/recurso/editar", params: opcoes }),
    editar: (r: Recurso) => router.push({ pathname: "/recurso/editar", params: { uuid: r.uuid } }),

    copiar: async (r: Recurso) => {
      await Clipboard.setStringAsync(textoParaCopiar(r));
      notify("Texto copiado para a área de transferência");
    },

    compartilharTexto: (r: Recurso) => void Share.share({ message: textoParaCopiar(r), title: tituloDe(r) }),

    pdf: async (r: Recurso) => {
      try {
        await baixarECompartilharPdf(recursoService.pdfDoRecurso(r.uuid), `IEP - ${TIPO[r.tipo].label} - ${tituloDe(r).slice(0, 60)}`);
      } catch (e) {
        notifyErro(e, "Não foi possível gerar o PDF");
      }
    },

    /** Exclui após confirmar; oferece "Desfazer" (recria com os mesmos dados), como no site. */
    excluir: async (r: Recurso, depois?: () => void) => {
      const rotulo = TIPO[r.tipo].label.toLowerCase();
      if (!(await confirmar(`Excluir ${rotulo}?`, `“${tituloDe(r)}” será excluído do acervo.`, "Excluir", true))) return;
      try {
        await excluirM.mutateAsync(r);
      } catch (e) {
        notifyErro(e);
        return;
      }
      depois?.();
      aviso(`${TIPO[r.tipo].label} ${r.tipo === "Pensamento" ? "excluído" : "excluída"}`, {
        rotulo: "Desfazer",
        executar: () => {
          salvarM
            .mutateAsync({ dados: { tipo: r.tipo, topicoUuid: r.topicoUuid, titulo: r.titulo, referencia: r.referencia, texto: r.texto } })
            .then(() => aviso("Exclusão desfeita"))
            .catch((e: unknown) => aviso(getErrorMessage(e)));
        },
      });
    },
  };
}
