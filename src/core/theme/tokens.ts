/** Paleta da marca (a mesma do site, Front-End/src/App.css). */
export const marca = {
  azul: "#2f5bea",
  roxo: "#8644d4",
  laranja: "#d9700f",
  verde: "#1f9d61",
  vermelho: "#d93a3a",
};

export const claro = {
  primary: marca.azul,
  onPrimary: "#ffffff",
  primarySoft: "#e8eefe",
  header: marca.azul,
  onHeader: "#ffffff",
  bg: "#f6f7fb",
  surface1: "#ffffff",
  surface2: "#f1f3f9",
  surface3: "#e7eaf3",
  border: "#e3e6ef",
  text1: "#1b2033",
  text2: "#565d75",
  text3: "#8389a0",
  ok: marca.verde,
  okBg: "#e6f6ee",
  warn: marca.laranja,
  warnBg: "#fdf1e6",
  danger: marca.vermelho,
  dangerBg: "#fdecec",
  info: marca.azul,
  infoBg: "#e8eefe",
  neutral: "#565d75",
  neutralBg: "#f1f3f9",
  ilustracao: marca.azul,
  experiencia: marca.laranja,
  pensamento: marca.roxo,
};

export type Cores = typeof claro;

export const escuro: Cores = {
  primary: "#6f8dff",
  onPrimary: "#0f1220",
  primarySoft: "#222b4d",
  header: "#171b2c",
  onHeader: "#e8eaf3",
  bg: "#0f1220",
  surface1: "#171b2c",
  surface2: "#1e2337",
  surface3: "#262c44",
  border: "#2a3049",
  text1: "#e8eaf3",
  text2: "#b3b8cc",
  text3: "#858ba3",
  ok: "#4fd18f",
  okBg: "#173326",
  warn: "#ffa552",
  warnBg: "#3a2a17",
  danger: "#ff6b6b",
  dangerBg: "#3a1f26",
  info: "#7d98ff",
  infoBg: "#222b4d",
  neutral: "#b3b8cc",
  neutralBg: "#1e2337",
  ilustracao: "#7d98ff",
  experiencia: "#ffa552",
  pensamento: "#c299ff",
};

export const espaco = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const raio = { sm: 6, md: 10, lg: 16, pill: 999 } as const;
export const fonte = { legenda: 12, pequeno: 13, base: 15, rotulo: 14, subtitulo: 17, titulo: 22, destaque: 28 } as const;

/** Alvo de toque mínimo (acessibilidade). */
export const ALVO_TOQUE = 48;

export type Tom = "ok" | "warn" | "danger" | "info" | "neutral";

/** Cor e fundo de um tom (alertas, selos). */
export function corDoTom(c: Cores, tom: Tom) {
  const mapa = {
    ok: [c.ok, c.okBg],
    warn: [c.warn, c.warnBg],
    danger: [c.danger, c.dangerBg],
    info: [c.info, c.infoBg],
    neutral: [c.neutral, c.neutralBg],
  } as const;
  const [cor, fundo] = mapa[tom];
  return { cor, fundo };
}
