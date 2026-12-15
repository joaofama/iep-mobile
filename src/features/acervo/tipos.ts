import type { Cores } from "@/core/theme/tokens";
import type { TipoRecurso } from "@/models/Recurso";
import type { IconName } from "@/shared/components";

export interface TipoInfo {
  label: string;
  plural: string;
  icone: IconName;
  novo: string;
  salvo: string;
  desc: string;
  /** rota da aba */
  rota: "/ilustracoes" | "/experiencias" | "/pensamentos";
}

/** Textos e ícones de cada tipo (os mesmos do site). */
export const TIPO: Record<TipoRecurso, TipoInfo> = {
  Ilustracao: {
    label: "Ilustração", plural: "Ilustrações", icone: "bulb-outline", novo: "Nova ilustração", salvo: "Ilustração salva",
    desc: "Comparações e histórias que tornam os ensinos vívidos e fáceis de lembrar.", rota: "/ilustracoes",
  },
  Experiencia: {
    label: "Experiência", plural: "Experiências", icone: "star-outline", novo: "Nova experiência", salvo: "Experiência salva",
    desc: "Relatos reais que mostram princípios em ação e motivam o ouvinte.", rota: "/experiencias",
  },
  Pensamento: {
    label: "Pensamento", plural: "Pensamentos", icone: "chatbox-ellipses-outline", novo: "Novo pensamento", salvo: "Pensamento salvo",
    desc: "Frases e citações curtas para introduzir ou concluir um ponto.", rota: "/pensamentos",
  },
};

/** Cor do tipo no tema atual. */
export function corDoTipo(cores: Cores, tipo: TipoRecurso): string {
  return { Ilustracao: cores.ilustracao, Experiencia: cores.experiencia, Pensamento: cores.pensamento }[tipo];
}
