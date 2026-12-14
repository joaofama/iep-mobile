import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { definirAoExpirarSessao } from "@/core/api/client";
import { sessionStore } from "@/core/auth/sessionStore";
import { normalizarEmail } from "@/core/utils/masks";
import type { LoginRequest, Sessao } from "@/models/Auth";

import { authService } from "./api";

interface AuthContexto {
  /** lendo a sessão gravada (a splash continua visível) */
  carregando: boolean;
  sessao: Sessao | null;
  /** saiu por 401: o login mostra "Sua sessão expirou" */
  expirou: boolean;
  entrar: (dados: LoginRequest) => Promise<Sessao>;
  sair: () => Promise<void>;
  atualizarSessao: (parcial: Partial<Sessao>) => Promise<void>;
}

const Contexto = createContext<AuthContexto | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [carregando, setCarregando] = useState(true);
  const [sessao, setSessaoEstado] = useState<Sessao | null>(null);
  const [expirou, setExpirou] = useState(false);
  // cópia síncrona da sessão, para atualizações parciais sem depender do ciclo de render
  const sessaoRef = useRef<Sessao | null>(null);
  const setSessao = useCallback((s: Sessao | null) => {
    sessaoRef.current = s;
    setSessaoEstado(s);
  }, []);

  useEffect(() => {
    let ativo = true;
    void sessionStore.carregar().then((s) => {
      if (!ativo) return;
      setSessao(s);
      setCarregando(false);
    });
    return () => { ativo = false; };
  }, [setSessao]);

  /** Sempre limpa armazenamento E cache: o próximo usuário não vê dados do anterior. */
  const encerrar = useCallback(async (porExpiracao: boolean) => {
    await sessionStore.limpar().catch(() => undefined);
    queryClient.clear();
    setExpirou(porExpiracao);
    setSessao(null);
  }, [queryClient, setSessao]);

  useEffect(() => {
    definirAoExpirarSessao(() => void encerrar(true));
    return () => definirAoExpirarSessao(null);
  }, [encerrar]);

  const entrar = useCallback(async (dados: LoginRequest) => {
    const email = normalizarEmail(dados.email);
    const r = await authService.login({ email, senha: dados.senha });
    const nova: Sessao = {
      uuid: r.uuid,
      email,
      nome: r.nome,
      perfil: r.perfil,
      trocarSenha: r.trocarSenha ?? false,
      expiraEmUtc: new Date(Date.now() + r.expiresIn * 1000).toISOString(),
    };
    queryClient.clear();
    await sessionStore.salvar(r.token, nova);
    setExpirou(false);
    setSessao(nova);
    return nova;
  }, [queryClient, setSessao]);

  const sair = useCallback(() => encerrar(false), [encerrar]);

  const atualizarSessao = useCallback(async (parcial: Partial<Sessao>) => {
    const atual = sessaoRef.current;
    if (!atual) return;
    const nova = { ...atual, ...parcial };
    setSessao(nova);
    await sessionStore.atualizar(nova);
  }, [setSessao]);

  const valor = useMemo<AuthContexto>(
    () => ({ carregando, sessao, expirou, entrar, sair, atualizarSessao }),
    [carregando, sessao, expirou, entrar, sair, atualizarSessao],
  );

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useAuth(): AuthContexto {
  const c = useContext(Contexto);
  if (!c) throw new Error("useAuth deve ser usado dentro de <AuthProvider>.");
  return c;
}
