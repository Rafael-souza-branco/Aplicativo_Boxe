import { useEffect, useState, type FormEvent } from 'react';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Field from '../../components/ui/Field';
import { useAuth } from '../../hooks/useAuth';
import { updateFullName } from '../../services/profileService';
import { validateName } from '../../utils/validation';

export default function Profile() {
  const { user, profile, role, refresh, signOut } = useAuth();
  const [name, setName] = useState(profile?.full_name ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => setName(profile?.full_name ?? ''), [profile?.full_name]);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaved(false);
    const invalid = validateName(name);
    setError(invalid);
    if (invalid || !user) return;

    setSaving(true);
    const result = await updateFullName(user.id, name);
    setSaving(false);
    if (result.ok) {
      setSaved(true);
      refresh();
    } else {
      setError('Não foi possível salvar. Tente novamente.');
    }
  }

  return (
    <section className="py-10">
      <h1 className="text-4xl font-bold">Perfil</h1>
      <form onSubmit={handleSave} noValidate className="mt-6 space-y-4">
        {saved && <Alert tone="success">Nome atualizado.</Alert>}
        <Field label="Nome completo" autoComplete="name" value={name} onChange={setName} error={error} />
        <div>
          <p className="mb-1.5 text-sm font-semibold">E-mail</p>
          <p className="min-h-12 border border-ink-line px-4 py-3 text-steel">{user?.email}</p>
        </div>
        {role === 'admin' && <p className="text-sm text-gold">Conta de administrador</p>}
        <Button type="submit" loading={saving}>
          Salvar nome
        </Button>
      </form>
      <div className="mt-10">
        <Button variant="ghost" onClick={() => void signOut()}>
          Sair da conta
        </Button>
      </div>
    </section>
  );
}
