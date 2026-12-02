import { APP_NAME } from '../../lib/brand';

interface LogoProps {
  size?: 'sm' | 'lg';
}

export default function Logo({ size = 'sm' }: LogoProps) {
  const text = size === 'lg' ? 'text-5xl' : 'text-2xl';
  const bar = size === 'lg' ? 'h-11 w-2' : 'h-6 w-1.5';
  return (
    <div className="flex items-center gap-3">
      <span className={`${bar} bg-blood`} aria-hidden="true" />
      <span className={`font-display font-extrabold uppercase leading-none tracking-wider ${text}`}>{APP_NAME}</span>
    </div>
  );
}
