import type { ReactNode } from 'react';

interface AlertProps {
  tone: 'error' | 'success' | 'info';
  children: ReactNode;
}

const TONES = {
  error: 'border-blood bg-blood/10',
  success: 'border-gold bg-gold/10',
  info: 'border-ink-line bg-ink-soft',
} as const;

export default function Alert({ tone, children }: AlertProps) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`border-l-2 px-4 py-3 text-sm ${TONES[tone]}`}>
      {children}
    </div>
  );
}
