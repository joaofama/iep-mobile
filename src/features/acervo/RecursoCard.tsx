import { memo } from "react";
import { Pressable, StyleSheet, View } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco, raio } from "@/core/theme/tokens";
import { trecho } from "@/core/utils/texto";
import { usePermissoes } from "@/features/perfil/hooks";
import type { Recurso } from "@/models/Recurso";
import { Icon } from "@/shared/components";

import { Destaque } from "./Destaque";
import type { Campo } from "./regras";
import { SeloTipo, SeloTopico } from "./Selos";
import { corDoTipo } from "./tipos";
import { useAcoesRecurso } from "./useAcoesRecurso";

interface RecursoCardProps {
  item: Recurso;
  q?: string;
  campo?: Campo;
  mostrarTipo?: boolean;
  /** ordem da lista, para anterior/próximo na leitura */
  ids?: string[];
}

/** Cartão de registro (como o do site): tópico, título, fonte, trecho e ações. */
export const RecursoCard = memo(function RecursoCard({ item: r, q = "", campo = "todos", mostrarTipo, ids }: RecursoCardProps) {
  const { cores } = useTheme();
  const { podeAlterar } = usePermissoes();
  const acoes = useAcoesRecurso();
  const qDe = (c: Campo) => (campo === "todos" || campo === c ? q : "");
  const pensamento = r.tipo === "Pensamento";

  return (
    <Pressable
      onPress={() => acoes.abrir(r, ids)}
      accessibilityRole="button"
      accessibilityLabel={`${r.titulo ?? trecho(r.texto, "", 80)}. Tópico ${r.topicoNome}. Toque para ler.`}
      android_ripple={{ color: cores.surface3 }}
      style={[estilos.card, { backgroundColor: cores.surface1, borderColor: cores.border, borderLeftColor: corDoTipo(cores, r.tipo) }]}
    >
      <View style={estilos.selos}>
        {mostrarTipo && <SeloTipo tipo={r.tipo} />}
        <SeloTopico nome={r.topicoNome} />
      </View>
      {!!r.titulo && <Destaque variante="subtitulo" texto={r.titulo} q={qDe("titulo")} numberOfLines={2} />}
      {!!r.referencia && (
        <View style={estilos.ref}>
          <Icon name="book-outline" size={14} color={cores.text3} />
          <Destaque variante="legenda" style={estilos.flex} texto={r.referencia} q={qDe("referencia")} numberOfLines={1} />
        </View>
      )}
      <Destaque
        suave={!pensamento}
        style={pensamento ? estilos.pensamento : undefined}
        texto={trecho(r.texto, qDe("conteudo"), r.titulo ? 200 : 260)}
        q={qDe("conteudo")}
        numberOfLines={r.titulo ? 3 : 5}
      />
      <View style={estilos.acoes}>
        <Pressable onPress={() => void acoes.copiar(r)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Copiar texto" style={estilos.acao}>
          <Icon name="copy-outline" size={20} color={cores.text2} />
        </Pressable>
        {podeAlterar(r) && (
          <Pressable onPress={() => acoes.editar(r)} hitSlop={8} accessibilityRole="button" accessibilityLabel="Editar" style={estilos.acao}>
            <Icon name="create-outline" size={20} color={cores.text2} />
          </Pressable>
        )}
      </View>
    </Pressable>
  );
});

const estilos = StyleSheet.create({
  card: { borderWidth: 1, borderLeftWidth: 4, borderRadius: raio.md, padding: espaco.lg, paddingBottom: espaco.xs, gap: espaco.sm, overflow: "hidden" },
  selos: { flexDirection: "row", flexWrap: "wrap", gap: espaco.xs },
  ref: { flexDirection: "row", alignItems: "center", gap: espaco.xs },
  pensamento: { fontStyle: "italic" },
  acoes: { flexDirection: "row", justifyContent: "flex-end" },
  acao: { width: 44, height: 40, alignItems: "center", justifyContent: "center" },
  flex: { flex: 1 },
});
