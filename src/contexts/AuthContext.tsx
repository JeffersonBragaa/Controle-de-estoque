'use client';

import React, { createContext, useState, useEffect, useCallback, useRef } from 'react';
import type { UsuarioPublico } from '@/types';

interface AuthContextData {
  usuario: UsuarioPublico | null;
  carregando: boolean;
  autenticado: boolean;
  erro: string | null;
  login: (email: string, senha: string) => Promise<{ success: boolean; message: string }>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextData>({} as AuthContextData);

let accessTokenEmMemoria: string | null = null;
let versaoSessao = 0;
let sessaoEncerrada = false;
let refreshEmAndamento: Promise<string | null> | null = null;
const observadores = new Set<() => void>();

export function getSessionVersion(): number {
  return versaoSessao;
}

export function getAccessToken(): string | null {
  return accessTokenEmMemoria;
}

export function setAccessToken(token: string | null): void {
  accessTokenEmMemoria = token;
  if (token) sessaoEncerrada = false;
  if (!token) {
    versaoSessao += 1;
    sessaoEncerrada = true;
  }
  observadores.forEach((observar) => observar());
}

function semAutenticacao(): Response {
  return Response.json({ success: false, message: 'Sessão encerrada. Entre novamente.' }, { status: 401 });
}

// Inicialização, timer e chamadas concorrentes compartilham a mesma rotação do cookie.
async function recuperarSessao(): Promise<string | null> {
  if (sessaoEncerrada) return null;
  if (refreshEmAndamento) return refreshEmAndamento;
  const versao = versaoSessao;
  const operacao = (async () => {
    const response = await fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' });
    if (response.status === 401 || response.status === 403) {
      if (versao === versaoSessao) setAccessToken(null);
      return null;
    }
    if (!response.ok) throw new Error('Não foi possível recuperar a sessão. Tente novamente.');
    const data = await response.json();
    if (!data.success || typeof data.data?.accessToken !== 'string' || !data.data.accessToken) {
      throw new Error('Resposta inválida ao recuperar a sessão. Tente novamente.');
    }
    const token: string = data.data.accessToken;
    if (versao === versaoSessao && !sessaoEncerrada) setAccessToken(token);
    // Logout pode precisar deste token para encerrar a sessão recém-renovada no servidor.
    return token;
  })();
  refreshEmAndamento = operacao;
  try {
    return await operacao;
  } finally {
    if (refreshEmAndamento === operacao) refreshEmAndamento = null;
  }
}

/** Faz fetch com Bearer e, no máximo, uma repetição após 401. */
export async function fetchAutenticado(url: string, options: RequestInit = {}): Promise<Response> {
  const versao = versaoSessao;
  if (sessaoEncerrada) return semAutenticacao();
  let token = getAccessToken() ?? await recuperarSessao();
  if (!token || versao !== versaoSessao || sessaoEncerrada) return semAutenticacao();
  const headers = new Headers(options.headers);
  headers.set('Authorization', `Bearer ${token}`);
  const response = await fetch(url, { ...options, headers });
  if (versao !== versaoSessao || sessaoEncerrada) return semAutenticacao();
  if (response.status !== 401) return response;

  // Streams são consumidos pelo primeiro fetch e não podem ser reenviados.
  if (typeof ReadableStream !== 'undefined' && options.body instanceof ReadableStream) return response;
  token = getAccessToken() !== token ? getAccessToken() : await recuperarSessao();
  if (!token || versao !== versaoSessao || sessaoEncerrada) return semAutenticacao();
  headers.set('Authorization', `Bearer ${token}`);
  const repetida = await fetch(url, { ...options, headers });
  if (versao !== versaoSessao || sessaoEncerrada) return semAutenticacao();
  if (repetida.status === 401) setAccessToken(null);
  return repetida;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioPublico | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const montado = useRef(false);

  const refreshUser = useCallback(async () => {
    if (montado.current) setCarregando(true);
    const versao = versaoSessao;
    try {
      const response = await fetchAutenticado('/api/auth/me');
      if (versao !== versaoSessao || !montado.current) return;
      if (response.status === 401) { setAccessToken(null); return; }
      if (!response.ok) throw new Error('Não foi possível carregar a sessão. Tente novamente.');
      const data = await response.json();
      if (versao !== versaoSessao || !montado.current) return;
      if (!data.success || !data.data) throw new Error('Não foi possível carregar a sessão. Tente novamente.');
      setUsuario(data.data);
      setErro(null);
    } catch {
      if (versao === versaoSessao && montado.current) {
        setErro('Não foi possível conectar ou recuperar a sessão. Tente novamente.');
      }
    } finally {
      if (versao === versaoSessao && montado.current) setCarregando(false);
    }
  }, []);

  useEffect(() => {
    montado.current = true;
    function agendar() {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
      if (!getAccessToken()) {
        setUsuario(null);
        setCarregando(false);
        setErro(null);
        return;
      }
      refreshTimerRef.current = setTimeout(async () => {
        const versao = versaoSessao;
        try { await recuperarSessao(); }
        catch {
          if (versao === versaoSessao && montado.current) {
            setErro('Não foi possível renovar a sessão. Tente novamente.');
          }
        }
      }, 13 * 60 * 1000);
    }
    observadores.add(agendar);
    async function inicializar() {
      try {
        const token = getAccessToken() ?? await recuperarSessao();
        if (!montado.current || sessaoEncerrada) return;
        if (token) await refreshUser();
      } catch {
        if (montado.current && !sessaoEncerrada) {
          setErro('Não foi possível conectar ou recuperar a sessão. Tente novamente.');
        }
      } finally {
        if (montado.current) setCarregando(false);
      }
    }
    void inicializar();
    return () => {
      montado.current = false;
      observadores.delete(agendar);
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    };
  }, [refreshUser]);

  const login = useCallback(async (email: string, senha: string) => {
    // Evita que o cookie de uma recuperação anterior sobrescreva o novo login.
    setAccessToken(null);
    const versao = versaoSessao;
    if (refreshEmAndamento) await refreshEmAndamento.catch(() => null);
    if (versao !== versaoSessao) return { success: false, message: 'Operação de autenticação cancelada.' };
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'include', body: JSON.stringify({ email, senha }),
      });
      const data = await response.json();
      if (versao !== versaoSessao) return { success: false, message: 'Operação de autenticação cancelada.' };
      if (response.ok && data.success && data.data?.accessToken && data.data?.usuario) {
        sessaoEncerrada = false;
        setAccessToken(data.data.accessToken);
        setUsuario(data.data.usuario);
        setErro(null);
        setCarregando(false);
        return { success: true, message: data.message };
      }
      return { success: false, message: data.message || 'Erro ao fazer login.' };
    } catch {
      return { success: false, message: 'Erro ao se conectar ao servidor.' };
    }
  }, []);

  const logoutFn = useCallback(async () => {
    let token = getAccessToken();
    // Também obtém um Bearer válido caso o access token já tenha expirado.
    const pendente = refreshEmAndamento ?? (!sessaoEncerrada ? recuperarSessao() : null);
    setAccessToken(null);
    try {
      // Aguarda inclusive o Set-Cookie de uma recuperação já enviada antes de limpar o cookie.
      if (pendente) token = await pendente.catch(() => null) ?? token;
      if (token) {
        await fetch('/api/auth/logout', {
          method: 'POST', headers: { Authorization: `Bearer ${token}` }, credentials: 'include',
        });
      }
    } catch {
      // A sessão local permanece encerrada mesmo se o servidor estiver indisponível.
    } finally {
      window.location.href = '/login';
    }
  }, []);

  return (
    <AuthContext.Provider value={{ usuario, carregando, autenticado: !!usuario, erro, login, logout: logoutFn, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}
