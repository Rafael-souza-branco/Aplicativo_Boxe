import { Link, useLocation } from 'react-router-dom';
import Icon from '../ui/Icon';
import { STUDENT_NAV, isNavActive } from '../../lib/navigation';

export default function BottomNav() {
  const { pathname } = useLocation();

  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-ink-line bg-ink-soft pb-safe-b"
    >
      <ul className="mx-auto grid h-nav max-w-xl grid-cols-5 items-stretch">
        {STUDENT_NAV.map((item) => {
          const active = isNavActive(item, pathname);
          const primary = item.icon === 'glove';
          return (
            <li key={item.to} className="flex">
              <Link
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-1 flex-col items-center justify-center gap-1 text-xs font-semibold ${
                  active ? 'text-white' : 'text-steel'
                }`}
              >
                {primary ? (
                  <span
                    className={`-mt-6 flex h-14 w-14 items-center justify-center rounded-full border-4 border-ink-soft ${
                      active ? 'bg-blood' : 'bg-blood-dark'
                    } text-white`}
                  >
                    <Icon name={item.icon} className="h-7 w-7" />
                  </span>
                ) : (
                  <Icon name={item.icon} className={`h-6 w-6 ${active ? 'text-blood' : ''}`} />
                )}
                <span className={primary ? '-mt-0.5' : ''}>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
