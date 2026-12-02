import { Outlet } from 'react-router-dom';
import Logo from '../components/ui/Logo';

export default function PublicLayout() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-6 pb-safe-b pt-12">
      <header className="mb-10">
        <Logo size="lg" />
        <div className="mt-4 h-0.5 w-16 bg-gold" aria-hidden="true" />
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
