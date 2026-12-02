import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Field from '../../components/ui/Field';
import { useAuth } from '../../hooks/useAuth';
import { homeForRole } from '../../lib/access';
import { ROUTES } from '../../lib/routes';
import { updatePassword } from '../../services/authService';
import { validatePassword, validatePasswordMatch } from '../../utils/validation';

// O link do e-mail abre esta tela já com uma sessão temporária de recuperação.
export default function ResetPassword() {
  const { status, role } = useAuth();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ password?: string | null; confirm?: string | null }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next = { password: validatePassword(password), confirm: validatePasswordMatch(password, confirm) };
    setErrors(next);
    setFormError(null);
    if (next.password || next.confirm) return;

    setSubmitting(true);
    const result = await updatePassword(password);
    setSubmitting(false);
    if (result.ok) setDone(true);
    else setFormError(result.message);
  }

  if (status === 'loading') {
    return <p role="status" className="text-steel">Verificando o link…</p>;
  }

  if (status === 'unauthenticated') {
    return (
      <section>
        <h1 className="text-4xl font-bold">Link inválido</h1>
        <div className="mt-6 space-y-4">
          <Alert tone="error">O link expirou ou já foi usado. Peça um novo.</Alert>
          <Link className="text-sm underline" to={ROUTES.forgotPassword}>
            Pedir novo link
          </Link>
        </div>
      </section>
    );
  }

  if (done) {
    return (
      <section>
        <h1 className="text-4xl font-bold">Senha alterada</h1>
        <div className="mt-6 space-y-4">
          <Alert tone="success">Sua nova senha já está valendo.</Alert>
          <Link className="flex min-h-12 items-center justify-center bg-blood font-semibold" to={role ? homeForRole(role) : ROUTES.login}>
            Continuar
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section>
      <h1 className="text-4xl font-bold">Nova senha</h1>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {formError && <Alert tone="error">{formError}</Alert>}
        <Field
          label="Nova senha"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          error={errors.password}
          hint="Ao menos 8 caracteres, com letras e números."
        />
        <Field label="Confirmar nova senha" type="password" autoComplete="new-password" value={confirm} onChange={setConfirm} error={errors.confirm} />
        <Button type="submit" loading={submitting}>
          Salvar nova senha
        </Button>
      </form>
    </section>
  );
}
