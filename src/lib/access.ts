import type { AppRole, AuthStatus } from '../types/auth.ts';
import { ROUTES } from './routes.ts';

export type Area = 'guest' | 'student' | 'admin';

export interface AccessState {
  status: AuthStatus;
  role: AppRole | null;
}

export type AccessDecision =
  | { kind: 'allow' }
  | { kind: 'wait' }
  | { kind: 'error' }
  | { kind: 'redirect'; to: string };

export function homeForRole(role: AppRole): string {
  return role === 'admin' ? ROUTES.admin.dashboard : ROUTES.app.home;
}

// Decisão de acesso às telas. É conveniência de interface: quem protege os dados é o RLS no banco.
//  - guest: telas para quem não entrou (login, cadastro, recuperar senha)
//  - student: área do aluno (administradores também podem entrar, para visualizar)
//  - admin: painel administrativo
export function decideAccess(area: Area, state: AccessState): AccessDecision {
  if (state.status === 'loading') return { kind: 'wait' };
  if (state.status === 'error') return { kind: 'error' };

  if (state.status === 'unauthenticated') {
    return area === 'guest' ? { kind: 'allow' } : { kind: 'redirect', to: ROUTES.login };
  }

  // Autenticado: sem papel conhecido não liberamos nada.
  if (!state.role) return { kind: 'error' };

  if (area === 'guest') return { kind: 'redirect', to: homeForRole(state.role) };
  if (area === 'admin' && state.role !== 'admin') return { kind: 'redirect', to: ROUTES.app.home };
  return { kind: 'allow' };
}

/** Aceita apenas caminhos internos. Bloqueia "//site.com", "https://..." e barras invertidas. */
export function safeRedirectPath(from: unknown): string | null {
  if (typeof from !== 'string') return null;
  if (!from.startsWith('/') || from.startsWith('//') || from.includes('\\')) return null;
  const guestPaths: string[] = [ROUTES.login, ROUTES.signup, ROUTES.forgotPassword, ROUTES.resetPassword];
  if (guestPaths.includes(from.split('?')[0])) return null;
  return from;
}
