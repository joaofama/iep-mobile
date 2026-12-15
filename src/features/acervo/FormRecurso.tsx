import { router, Stack, usePreventRemove } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, View, type TextInputInstance } from "react-native";

import { useTheme } from "@/core/theme/ThemeProvider";
import { espaco } from "@/core/theme/tokens";
import { ApiError } from "@/core/utils/errors";
import { plural } from "@/core/utils/texto";
import { usePermissoes } from "@/features/perfil/hooks";
import { TIPOS, type TipoRecurso } from "@/models/Recurso";
import { Button, EmptyState, Screen, Segmented, SelectField, TextField, Txt } from "@/shared/components";
import { confirmar, notifyErro } from "@/shared/feedback";
import { useSnackbar } from "@/shared/Snackbar";

import { EstadoAcervo } from "./EstadoAcervo";
import { useAcervo, useGarantirTopico, useSalvarRecurso } from "./hooks";
import { corDoTipo, TIPO } from "./tipos";
import { useAcoesRecurso } from "./useAcoesRecurso";

const NOVO_TOPICO = "__novo";
type Campo = "topico" | "titulo" | "texto";

interface Props {
  uuid?: string;
  tipo?: string;
  topico?: string;
}

/** Criar ou editar registro (o formulário do site), com aviso ao sair sem salvar. */
export function FormRecurso(props: Props) {
  return <EstadoAcervo>{() => <Conteudo {...props} />}</EstadoAcervo>;
}

function Conteudo({ uuid, tipo: tipoInicial, topico: topicoInicial }: Props) {
  const { cores } = useTheme();
  const acervo = useAcervo();
  const { podeIncluir, podeAlterar, podeGerenciarTopicos } = usePermissoes();
  const salvar = useSalvarRecurso();
  const garantir = useGarantirTopico();
  const acoes = useAcoesRecurso();
  const aviso = useSnackbar();
  const item = uuid ? acervo.recurso(uuid) : undefined;
  const edicao = !!uuid;

  const [tipo, setTipo] = useState<TipoRecurso>(item?.tipo ?? (TIPOS.includes(tipoInicial as TipoRecurso) ? (tipoInicial as TipoRecurso) : "Ilustracao"));
  const [topico, setTopico] = useState(item?.topicoUuid ?? topicoInicial ?? "");
  const [novoTopico, setNovoTopico] = useState("");
  const [referencia, setReferencia] = useState(item?.referencia ?? "");
  const [titulo, setTitulo] = useState(item?.titulo ?? "");
  const [texto, setTexto] = useState(item?.texto ?? "");
  const [erros, setErros] = useState<Partial<Record<Campo, string>>>({});
  const [salvando, setSalvando] = useState(false);
  const [inicial] = useState(() => JSON.stringify([tipo, topico, novoTopico, referencia, titulo, texto]));
  const tituloRef = useRef<TextInputInstance>(null);
  const textoRef = useRef<TextInputInstance>(null);

  const sujo = JSON.stringify([tipo, topico, novoTopico, referencia, titulo, texto]) !== inicial;
  const [liberado, setLiberado] = useState(false);
  usePreventRemove(sujo && !liberado && !salvando, ({ repeat }) => {
    void confirmar("Descartar alterações?", "Você tem alterações que ainda não foram salvas.", "Descartar", true).then((ok) => {
      if (ok) { setLiberado(true); repeat(); }
    });
  });

  if (edicao && !item) return <EmptyState icone="document-outline" titulo="Registro não encontrado" texto="Ele pode ter sido excluído." />;
  if (edicao ? !podeAlterar(item!) : !podeIncluir) {
    return <EmptyState icone="lock-closed-outline" titulo="Sem permissão" texto={edicao ? "Você só pode alterar os registros que cadastrou." : "Seu perfil só permite consultar o acervo."} />;
  }

  const pensamento = tipo === "Pensamento";
  const limpa = (c: Campo) => setErros((e) => ({ ...e, [c]: undefined }));

  const enviar = async () => {
    if (salvando) return;
    const nome = novoTopico.trim();
    const e: Partial<Record<Campo, string>> = {};
    if (!topico || (topico === NOVO_TOPICO && !nome)) e.topico = "Escolha ou crie um tópico.";
    if (!pensamento && !titulo.trim()) e.titulo = "Dê um título para encontrar este registro depois.";
    if (!texto.trim()) e.texto = "Escreva o conteúdo.";
    setErros(e);
    if (e.titulo) tituloRef.current?.focus();
    else if (e.texto) textoRef.current?.focus();
    if (Object.values(e).some(Boolean)) return;

    setSalvando(true);
    try {
      const topicoUuid = topico === NOVO_TOPICO ? (await garantir.mutateAsync(nome)).topico.uuid : topico;
      const salvo = await salvar.mutateAsync({
        dados: { tipo, topicoUuid, titulo: titulo.trim() || null, referencia: referencia.trim() || null, texto: texto.trim() },
        uuid,
      });
      setLiberado(true);
      router.back();
      aviso(TIPO[tipo].salvo, edicao ? undefined : { rotulo: "Abrir", executar: () => acoes.abrir(salvo) });
    } catch (err) {
      const campos = err instanceof ApiError ? err.campos : {};
      const doServidor: Partial<Record<Campo, string>> = {
        topico: campos.topicoUuid, titulo: campos.titulo, texto: campos.texto,
      };
      if (Object.values(doServidor).some(Boolean)) setErros(doServidor);
      else notifyErro(err, "Não foi possível salvar o registro");
    } finally {
      setSalvando(false);
    }
  };

  const opcoesTopico = [
    ...acervo.topicosOrdenados.map((t) => ({ valor: t.uuid, rotulo: t.nome })),
    ...(podeGerenciarTopicos ? [{ valor: NOVO_TOPICO, rotulo: "＋ Criar novo tópico…" }] : []),
  ];

  return (
    <>
      <Stack.Screen options={{ title: edicao ? `Editar ${TIPO[tipo].label.toLowerCase()}` : TIPO[tipo].novo }} />
      <Screen
        rodape={<Button titulo={edicao ? "Salvar alterações" : "Salvar"} icone="checkmark" carregando={salvando} onPress={() => void enviar()} bloco testID="recurso-salvar" />}
      >
        <View style={estilos.campo}>
          <Txt variante="rotulo">O que você quer guardar?</Txt>
          <Segmented
            rotulo="Tipo"
            valor={tipo}
            onChange={setTipo}
            opcoes={TIPOS.map((t) => ({ valor: t, rotulo: TIPO[t].label, icone: TIPO[t].icone, cor: corDoTipo(cores, t) }))}
          />
        </View>
        <SelectField
          label="Tópico" obrigatorio buscavel valor={topico} opcoes={opcoesTopico} placeholder="Selecione um tópico…"
          onChange={(v) => { setTopico(v); limpa("topico"); }} erro={topico === NOVO_TOPICO ? undefined : erros.topico} testID="recurso-topico"
        />
        {topico === NOVO_TOPICO && (
          <TextField
            label="Nome do novo tópico" obrigatorio value={novoTopico} maxLength={60} autoFocus
            onChangeText={(v) => { setNovoTopico(v); limpa("topico"); }} erro={erros.topico}
          />
        )}
        <TextField
          ref={tituloRef} label={pensamento ? "Título (opcional)" : "Título"} obrigatorio={!pensamento} value={titulo} maxLength={140}
          placeholder="Um nome curto para encontrar depois" onChangeText={(v) => { setTitulo(v); limpa("titulo"); }} erro={erros.titulo}
          returnKeyType="next" testID="recurso-titulo"
        />
        <TextField
          label="Fonte / referência (opcional)" value={referencia} maxLength={160} placeholder="Ex.: w94 1/9 p. 29"
          onChangeText={setReferencia} autoCapitalize="none"
        />
        <TextField
          ref={textoRef} label="Conteúdo" obrigatorio value={texto} multiline textAlignVertical="top"
          placeholder="Cole ou escreva o texto aqui…" onChangeText={(v) => { setTexto(v); limpa("texto"); }} erro={erros.texto}
          dica={`Parágrafos em branco são preservados na leitura · ${plural(texto.trim().length, "caractere", "caracteres")}`}
          inputStyle={estilos.texto} testID="recurso-texto"
        />
      </Screen>
    </>
  );
}

const estilos = StyleSheet.create({
  campo: { gap: espaco.xs },
  texto: { minHeight: 180 },
});
