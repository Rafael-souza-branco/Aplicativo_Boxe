export interface AuthErrorLike {
  message?: string;
  code?: string;
  status?: number;
}

// Traduz erros do Supabase Auth. Nunca devolve a mensagem original ao usuário.
export function translateAuthError(error: AuthErrorLike | null | undefined): string {
  if (!error) return '';
  const code = error.code ?? '';
  const msg = (error.message ?? '').toLowerCase();

  if (code === 'invalid_credentials' || msg.includes('invalid login credentials')) {
    return 'E-mail ou senha incorretos.';
  }
  if (code === 'email_not_confirmed' || msg.includes('email not confirmed')) {
    return 'Confirme seu e-mail antes de entrar. Verifique a caixa de entrada e o spam.';
  }
  if (error.status === 429 || code.includes('rate_limit') || msg.includes('rate limit')) {
    return 'Muitas tentativas. Aguarde alguns minutos e tente novamente.';
  }
  if (code === 'weak_password') return 'Senha fraca. Use ao menos 8 caracteres com letras e números.';
  if (code === 'same_password') return 'A nova senha precisa ser diferente da atual.';
  if (msg.includes('failed to fetch') || msg.includes('network') || msg.includes('fetch failed')) {
    return 'Sem conexão com o servidor. Verifique sua internet.';
  }
  return 'Não foi possível concluir. Tente novamente.';
}

export function isNetworkOrRateLimit(error: AuthErrorLike): boolean {
  const text = translateAuthError(error);
  return text.startsWith('Sem conexão') || text.startsWith('Muitas tentativas');
}
