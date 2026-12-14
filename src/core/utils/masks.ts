/** Mesmo formato aceito pela API (Usuario.EmailRegex): algo@dominio.tld, sem espaços. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const EMAIL_MAX = 254;

export function emailValido(email: string): boolean {
  const e = email.trim();
  return e.length <= EMAIL_MAX && EMAIL.test(e);
}

/** E-mail como a API compara: sem espaços nas pontas e em minúsculas. */
export const normalizarEmail = (email: string) => email.trim().toLowerCase();

/** Iniciais para o avatar ("João Fama" -> "JF"). */
export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return "?";
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (partes[0][0] + ultima).toUpperCase();
}
