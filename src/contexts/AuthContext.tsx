import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { loadAccount, type AccountData } from '../services/profileService';
import * as authService from '../services/authService';
import type { AppRole, AuthStatus, Profile } from '../types/auth';

export interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  profile: Profile | null;
  role: AppRole | null;
  signOut: () => Promise<void>;
  /** Recarrega papel e perfil (ex.: após editar o nome ou ser promovido a administrador). */
  refresh: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

interface LoadedAccount extends AccountData {
  userId: string;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [initialized, setInitialized] = useState(false);
  const [account, setAccount] = useState<LoadedAccount | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  // Sessão: leitura inicial (persistida) + eventos de login/logout/renovação de token.
  // O callback não faz chamadas ao Supabase: isso pode travar o cliente.
  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      setSession(data.session);
      setInitialized(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setInitialized(true);
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Papel e perfil: recarregados só quando o usuário muda (renovar token não dispara nova leitura).
  const userId = session?.user.id ?? null;
  useEffect(() => {
    if (!userId) {
      setAccount(null);
      return;
    }
    let active = true;
    loadAccount(userId)
      .then((data) => active && setAccount({ ...data, userId }))
      .catch(() => active && setAccount({ userId, role: null, profile: null, failed: true }));
    return () => {
      active = false;
    };
  }, [userId, reloadKey]);

  const status: AuthStatus = useMemo(() => {
    if (!initialized) return 'loading';
    if (!session) return 'unauthenticated';
    if (!account || account.userId !== userId) return 'loading';
    return account.failed ? 'error' : 'authenticated';
  }, [initialized, session, account, userId]);

  const signOut = useCallback(async () => {
    await authService.signOut();
  }, []);
  const refresh = useCallback(() => setReloadKey((k) => k + 1), []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user: session?.user ?? null,
      profile: account?.profile ?? null,
      role: status === 'authenticated' ? account?.role ?? null : null,
      signOut,
      refresh,
    }),
    [status, session, account, signOut, refresh],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
