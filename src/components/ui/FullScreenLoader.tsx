import Logo from './Logo';

export default function FullScreenLoader() {
  return (
    <div role="status" aria-live="polite" className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6">
      <Logo />
      <div className="h-0.5 w-24 animate-pulse bg-gold" aria-hidden="true" />
      <p className="text-sm text-steel">Carregando…</p>
    </div>
  );
}
