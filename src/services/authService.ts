import { supabase } from '../lib/supabase';
import { ROUTES } from '../lib/routes';
import { isNetworkOrRateLimit, translateAuthError } from '../utils/authErrors';

export type ServiceResult = { ok: true } | { ok: false; message: string };

const ok: ServiceResult = { ok: true };
const fail = (error: Parameters<typeof translateAuthError>[0]): ServiceResult => ({
  ok: false,
  message: translateAuthError(error),
});

export async function signIn(email: string, password: string): Promise<ServiceResult> {
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
  return error ? fail(error) : ok;
}

// O papel NUNCA é enviado: o trigger handle_new_user cria sempre "student".
export async function signUp(fullName: string, email: string, password: string): Promise<ServiceResult> {
  const { error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: { full_name: fullName.trim() },
      emailRedirectTo: `${window.location.origin}${ROUTES.login}`,
    },
  });
  return error ? fail(error) : ok;
}

export async function signOut(): Promise<ServiceResult> {
  const { error } = await supabase.auth.signOut();
  return error ? fail(error) : ok;
}

// Não revela se o e-mail existe: só falhas de rede ou limite de envios viram erro para a pessoa.
export async function requestPasswordReset(email: string): Promise<ServiceResult> {
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
    redirectTo: `${window.location.origin}${ROUTES.resetPassword}`,
  });
  if (error && isNetworkOrRateLimit(error)) return fail(error);
  return ok;
}

export async function updatePassword(newPassword: string): Promise<ServiceResult> {
  const { error } = await supabase.auth.updateUser({ password: newPassword });
  return error ? fail(error) : ok;
}
