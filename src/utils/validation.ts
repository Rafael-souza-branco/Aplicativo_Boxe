// Validação de formulários. Retorna a mensagem de erro ou null quando válido.
export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 72; // limite do bcrypt usado pelo Supabase Auth

export function validateName(value: string): string | null {
  const v = value.trim();
  if (v.length < 2) return 'Informe seu nome completo.';
  if (v.length > 120) return 'O nome pode ter no máximo 120 caracteres.';
  return null;
}

export function validateEmail(value: string): string | null {
  const v = value.trim();
  if (!v) return 'Informe seu e-mail.';
  if (v.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Informe um e-mail válido.';
  return null;
}

export function validatePassword(value: string): string | null {
  if (value.length < PASSWORD_MIN) return `A senha precisa ter ao menos ${PASSWORD_MIN} caracteres.`;
  if (new TextEncoder().encode(value).length > PASSWORD_MAX) return `A senha pode ter no máximo ${PASSWORD_MAX} caracteres.`;
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) return 'Use letras e números na senha.';
  return null;
}

export function validatePasswordMatch(password: string, confirmation: string): string | null {
  return password === confirmation ? null : 'As senhas não são iguais.';
}
