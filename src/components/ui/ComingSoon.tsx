interface ComingSoonProps {
  title: string;
  description: string;
  /** Fase do projeto em que a tela será implementada (indicação para quem desenvolve). */
  phase: number;
}

// Estado vazio honesto das telas ainda não implementadas. Não exibe dados simulados.
export default function ComingSoon({ title, description, phase }: ComingSoonProps) {
  return (
    <section className="py-10">
      <h1 className="text-4xl font-bold">{title}</h1>
      <p className="mt-3 max-w-prose text-steel">{description}</p>
      <div className="mt-8 border-l-2 border-gold bg-ink-soft px-4 py-4">
        <p className="font-semibold">Esta tela ainda não está disponível.</p>
        <p className="mt-1 text-sm text-steel">Implementação prevista na fase {phase} do projeto.</p>
      </div>
    </section>
  );
}
