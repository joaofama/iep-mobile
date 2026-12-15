import { useState } from "react";
import { StyleSheet, View } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco } from "@/core/theme/tokens";
import { plural } from "@/core/utils/texto";
import { TIPOS, type TipoRecurso } from "@/models/Recurso";
import { Button, Card, Chip, Screen, Section, SelectField, SwitchRow, Txt } from "@/shared/components";
import { notify, notifyErro } from "@/shared/feedback";

import { recursoService } from "./api";
import { EstadoAcervo } from "./EstadoAcervo";
import { useAcervo } from "./hooks";
import { baixarECompartilharPdf } from "./pdf";
import { corDoTipo, TIPO } from "./tipos";

/** Exportar para PDF: mesmos filtros do site; o arquivo é gerado pela API e compartilhado. */
export function Exportar() {
  return <EstadoAcervo>{() => <Conteudo />}</EstadoAcervo>;
}

function Conteudo() {
  const { cores } = useTheme();
  const acervo = useAcervo();
  const [tipos, setTipos] = useState<Set<TipoRecurso>>(() => new Set(TIPOS));
  const [topico, setTopico] = useState("");
  const [ordem, setOrdem] = useState<"Topico" | "Titulo">("Topico");
  const [capa, setCapa] = useState(true);
  const [quebra, setQuebra] = useState(false);
  const [gerando, setGerando] = useState(false);

  const contar = (k: TipoRecurso) => acervo.contar((r) => r.tipo === k && (!topico || r.topicoUuid === topico));
  const total = TIPOS.filter((k) => tipos.has(k)).reduce((n, k) => n + contar(k), 0);

  const alternar = (k: TipoRecurso) => setTipos((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });

  const gerar = async () => {
    const comItens = TIPOS.filter((k) => tipos.has(k) && contar(k) > 0);
    if (!comItens.length) { notify("Nada para exportar com esses filtros"); return; }
    setGerando(true);
    try {
      const nome = comItens.length === 1 ? TIPO[comItens[0]].plural : "Ilustrações, Experiências e Pensamentos";
      await baixarECompartilharPdf(
        recursoService.pdfDoAcervo({ tipos: comItens, topico: topico || undefined, ordem, capa, quebraPagina: quebra }),
        `IEP - ${nome} - ${new Date().toISOString().slice(0, 10)}`,
        "Compartilhar PDF do acervo",
      );
    } catch (e) {
      notifyErro(e, "Não foi possível gerar o PDF");
    } finally {
      setGerando(false);
    }
  };

  return (
    <Screen rodape={<Button titulo={gerando ? "Gerando PDF…" : "Gerar e compartilhar PDF"} icone="document-text-outline" carregando={gerando} desabilitado={!total} onPress={() => void gerar()} bloco testID="exportar-gerar" />}>
      <Txt suave>Gere um documento com suas ilustrações, experiências e pensamentos, pronto para guardar, enviar ou imprimir.</Txt>
      <Section titulo="O que exportar">
        <View style={estilos.chips}>
          {TIPOS.map((k) => (
            <Chip key={k} rotulo={TIPO[k].plural} icone={TIPO[k].icone} cor={corDoTipo(cores, k)} ativo={tipos.has(k)} onPress={() => alternar(k)} contagem={contar(k)} />
          ))}
        </View>
        <SelectField
          label="Tópico" buscavel valor={topico} onChange={setTopico}
          opcoes={[{ valor: "", rotulo: "Todos os tópicos" }, ...acervo.topicosOrdenados.map((t) => ({ valor: t.uuid, rotulo: t.nome }))]}
        />
        <SelectField
          label="Organizar por" valor={ordem} onChange={(v) => setOrdem(v as "Topico" | "Titulo")}
          opcoes={[{ valor: "Topico", rotulo: "Tópico (agrupado)" }, { valor: "Titulo", rotulo: "Título (A–Z)" }]}
        />
      </Section>
      <Section titulo="Opções">
        <SwitchRow titulo="Incluir capa e sumário" valor={capa} onChange={setCapa} />
        <SwitchRow titulo="Cada registro em uma nova página" valor={quebra} onChange={setQuebra} />
      </Section>
      <Card>
        <Txt variante="titulo">{total.toLocaleString("pt-BR")}</Txt>
        <Txt suave>{total === 1 ? "registro" : "registros"} no PDF{topico ? ` · somente o tópico ${acervo.topico(topico)?.nome ?? ""}` : ""}</Txt>
        {TIPOS.filter((k) => tipos.has(k)).map((k) => (
          <Txt key={k} variante="legenda">{TIPO[k].plural}: {plural(contar(k), "registro", "registros")}</Txt>
        ))}
      </Card>
    </Screen>
  );
}

const estilos = StyleSheet.create({ chips: { flexDirection: "row", flexWrap: "wrap", gap: espaco.sm } });
