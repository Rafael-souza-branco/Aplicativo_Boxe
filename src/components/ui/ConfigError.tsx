import Logo from './Logo';

export default function ConfigError({ reason }: { reason: string }) {
  return (
    <main className="mx-auto max-w-md px-6 py-16">
      <Logo />
      <h1 className="mt-10 text-4xl font-bold">Configuração pendente</h1>
      <p className="mt-3 text-steel">{reason}</p>
      <p className="mt-6 text-sm text-steel">
        Copie <code>.env.example</code> para <code>.env</code>, preencha as variáveis e reinicie com <code>npm run dev</code>.
      </p>
    </main>
  );
}
