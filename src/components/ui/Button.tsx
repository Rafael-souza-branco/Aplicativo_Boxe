import type { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost';
  loading?: boolean;
}

export default function Button({ variant = 'primary', loading = false, disabled, children, className = '', ...rest }: ButtonProps) {
  const style =
    variant === 'primary'
      ? 'bg-blood text-white active:bg-blood-dark'
      : 'border border-ink-line bg-transparent text-white active:bg-ink-soft';
  return (
    <button
      {...rest}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={`flex min-h-12 w-full items-center justify-center px-6 font-semibold disabled:opacity-60 ${style} ${className}`}
    >
      {loading ? 'Aguarde…' : children}
    </button>
  );
}
