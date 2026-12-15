/**
 * Ordem da lista de onde o registro foi aberto, para navegar anterior/próximo na leitura
 * (como as setas ← → do site). Fica em memória: não vai na URL.
 */
let sequencia: string[] = [];

export function definirSequencia(ids: string[]) {
  sequencia = ids;
}

export function vizinhos(uuid: string): { anterior?: string; proximo?: string; posicao: number; total: number } {
  const i = sequencia.indexOf(uuid);
  if (i < 0) return { posicao: 0, total: 0 };
  return { anterior: sequencia[i - 1], proximo: sequencia[i + 1], posicao: i + 1, total: sequencia.length };
}
