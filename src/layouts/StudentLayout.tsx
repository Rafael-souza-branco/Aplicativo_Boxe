import { Outlet } from 'react-router-dom';
import BottomNav from '../components/layout/BottomNav';
import Logo from '../components/ui/Logo';

export default function StudentLayout() {
  return (
    <div className="mx-auto min-h-dvh max-w-xl">
      <header className="sticky top-0 z-20 border-b border-ink-line bg-ink/95 px-5 py-4 backdrop-blur">
        <Logo />
      </header>
      <main className="px-5 pb-[calc(theme(spacing.nav)+2.5rem+env(safe-area-inset-bottom))]">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
