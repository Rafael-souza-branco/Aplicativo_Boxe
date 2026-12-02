import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { decideAccess, safeRedirectPath, type Area } from '../../lib/access';
import FullScreenLoader from '../ui/FullScreenLoader';
import Button from '../ui/Button';

interface RouteGuardProps {
  area: Area;
}

// Decide se a tela pode abrir. É só experiência de uso: os dados continuam protegidos pelo RLS.
export default function RouteGuard({ area }: RouteGuardProps) {
  const { status, role, refresh, signOut } = useAuth();
  const location = useLocation();
  const decision = decideAccess(area, { status, role });

  if (decision.kind === 'wait') return <FullScreenLoader />;

  if (decision.kind === 'error') {
    return (
      <main className="mx-auto max-w-md px-6 py-24">
        <h1 className="text-4xl font-bold">Não foi possível carregar sua conta</h1>
        <p className="mt-3 text-steel">Verifique sua conexão e tente novamente.</p>
        <div className="mt-8 space-y-3">
          <Button onClick={refresh}>Tentar novamente</Button>
          <Button variant="ghost" onClick={() => void signOut()}>
            Sair
          </Button>
        </div>
      </main>
    );
  }

  if (decision.kind === 'redirect') {
    // Guarda o destino original para voltar depois do login; em telas de convidado usa o "from" salvo.
    const from = (location.state as { from?: unknown } | null)?.from;
    const target = area === 'guest' ? safeRedirectPath(from) ?? decision.to : decision.to;
    const state = area === 'guest' ? undefined : { from: location.pathname + location.search };
    return <Navigate to={target} replace state={state} />;
  }

  return <Outlet />;
}
