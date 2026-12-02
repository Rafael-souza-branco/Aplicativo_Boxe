import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import Logo from '../components/ui/Logo';
import { ADMIN_NAV, isNavActive } from '../lib/navigation';
import { ROUTES } from '../lib/routes';
import { useAuth } from '../hooks/useAuth';

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const { signOut } = useAuth();

  // Fecha o menu ao navegar.
  useEffect(() => setOpen(false), [pathname]);

  const links = (
    <ul className="space-y-1">
      {ADMIN_NAV.map((item) => {
        const active = isNavActive(item, pathname);
        return (
          <li key={item.to}>
            <Link
              to={item.to}
              aria-current={active ? 'page' : undefined}
              className={`flex min-h-12 items-center gap-3 border-l-2 px-4 text-sm font-semibold ${
                active ? 'border-blood bg-ink text-white' : 'border-transparent text-steel'
              }`}
            >
              <Icon name={item.icon} className="h-5 w-5" />
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  const logout = (
    <button type="button" onClick={() => void signOut()} className="mt-2 min-h-12 px-4 text-left text-sm text-steel underline">
      Sair da conta
    </button>
  );

  return (
    <div className="min-h-dvh md:grid md:grid-cols-[16rem_1fr]">
      <aside className="hidden border-r border-ink-line bg-ink-soft md:block">
        <div className="px-4 py-5">
          <Logo />
          <p className="mt-2 pl-4 text-xs text-gold">Painel administrativo</p>
        </div>
        {links}
        <Link to={ROUTES.app.home} className="mt-6 block px-4 text-sm text-steel underline">
          Ver como aluno
        </Link>
        <div className="px-0">{logout}</div>
      </aside>

      <div>
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-ink-line bg-ink-soft px-4 py-3 md:hidden">
          <Logo />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="admin-menu"
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            className="flex h-12 w-12 items-center justify-center"
          >
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </header>
        {open && (
          <div id="admin-menu" className="border-b border-ink-line bg-ink-soft pb-3 md:hidden">
            {links}
            {logout}
          </div>
        )}
        <main className="mx-auto max-w-5xl px-5 pb-12 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
