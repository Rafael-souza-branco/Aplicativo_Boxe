// Impede o uso acidental de chaves administrativas no frontend.
// A chave service_role ignora o RLS: se ela vazasse no navegador, qualquer pessoa leria e alteraria tudo.

function decodeBase64Url(part: string): string {
  const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
  const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
  return new TextDecoder().decode(Uint8Array.from(atob(padded), (c) => c.charCodeAt(0)));
}

/** Retorna uma mensagem se a chave for administrativa; null se parecer segura (ou ausente). */
export function supabaseKeyProblem(key: string | undefined): string | null {
  if (!key) return null;
  if (key.startsWith('sb_secret_')) {
    return 'A chave informada é uma chave secreta. Use somente a chave pública (publishable/anon).';
  }
  const parts = key.split('.');
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(decodeBase64Url(parts[1])) as { role?: string };
      if (payload.role === 'service_role') {
        return 'A chave informada é a service_role. Use somente a chave pública (publishable/anon).';
      }
    } catch {
      // JWT ilegível: não bloqueia, o Supabase recusará se for inválido.
    }
  }
  return null;
}

export type SupabaseConfigCheck = { ok: true } | { ok: false; reason: string };

export function checkSupabaseConfig(url: string | undefined, key: string | undefined): SupabaseConfigCheck {
  if (!url || !key) {
    return {
      ok: false,
      reason: 'Defina VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY no arquivo .env e reinicie o servidor.',
    };
  }
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { ok: false, reason: 'VITE_SUPABASE_URL não é um endereço válido.' };
  }
  const local = parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
  if (parsed.protocol !== 'https:' && !local) {
    return { ok: false, reason: 'VITE_SUPABASE_URL deve usar https.' };
  }
  const problem = supabaseKeyProblem(key);
  if (problem) return { ok: false, reason: problem };
  return { ok: true };
}
