import { supabase } from '../lib/supabase';
import type { AppRole, Profile } from '../types/auth';

export interface AccountData {
  role: AppRole | null;
  profile: Profile | null;
  failed: boolean;
}

// Papel e perfil vêm do banco (RLS: cada usuário lê apenas as próprias linhas).
export async function loadAccount(userId: string): Promise<AccountData> {
  const [roleRes, profileRes] = await Promise.all([
    supabase.from('user_roles').select('role').eq('user_id', userId).maybeSingle(),
    supabase.from('profiles').select('id, full_name, avatar_url').eq('id', userId).maybeSingle(),
  ]);

  const rawRole = roleRes.data?.role;
  const role: AppRole | null = rawRole === 'admin' || rawRole === 'student' ? rawRole : null;
  const failed = Boolean(roleRes.error || profileRes.error) || role === null;

  return { role, profile: (profileRes.data as Profile | null) ?? null, failed };
}

export async function updateFullName(userId: string, fullName: string): Promise<{ ok: boolean }> {
  const { error } = await supabase.from('profiles').update({ full_name: fullName.trim() }).eq('id', userId);
  return { ok: !error };
}
