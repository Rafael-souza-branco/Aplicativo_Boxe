import { Link } from 'react-router-dom';
import { ROUTES } from '../lib/routes';

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md px-6 py-24">
      <h1 className="text-5xl font-bold">Página não encontrada</h1>
      <p className="mt-3 text-steel">O endereço não existe ou foi movido.</p>
      <Link to={ROUTES.login} className="mt-8 inline-flex min-h-12 items-center bg-blood px-6 font-semibold">
        Voltar ao início
      </Link>
    </main>
  );
}
