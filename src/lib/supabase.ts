import { createClient } from '@supabase/supabase-js';
import { checkSupabaseConfig } from './keyguard';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined;

export const supabaseConfig = checkSupabaseConfig(url, key);

// Só usa a chave se ela passou na checagem (nunca aceita service_role).
// Sem configuração válida, o cliente recebe valores inertes e o app mostra a tela de configuração.
export const supabase = createClient(
  supabaseConfig.ok ? url! : 'http://localhost:0',
  supabaseConfig.ok ? key! : 'chave-nao-configurada',
  {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  },
);
