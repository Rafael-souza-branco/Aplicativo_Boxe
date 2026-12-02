import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Field from '../../components/ui/Field';
import { ROUTES } from '../../lib/routes';
import { requestPasswordReset } from '../../services/authService';
import { validateEmail } from '../../utils/validation';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const invalid = validateEmail(email);
    setError(invalid);
    setFormError(null);
    if (invalid) return;

    setSubmitting(true);
    const result = await requestPasswordReset(email);
    setSubmitting(false);
    if (result.ok) setDone(true);
    else setFormError(result.message);
  }

  return (
    <section>
      <h1 className="text-4xl font-bold">Recuperar senha</h1>
      {done ? (
        <div className="mt-6 space-y-4">
          <Alert tone="success">Se esse e-mail estiver cadastrado, enviamos um link para criar uma nova senha.</Alert>
          <Link className="text-sm underline" to={ROUTES.login}>
            Voltar ao login
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <p className="text-steel">Informe o e-mail da sua conta para receber o link.</p>
          {formError && <Alert tone="error">{formError}</Alert>}
          <Field label="E-mail" type="email" autoComplete="email" inputMode="email" value={email} onChange={setEmail} error={error} />
          <Button type="submit" loading={submitting}>
            Enviar link
          </Button>
          <Link className="block text-sm underline" to={ROUTES.login}>
            Voltar ao login
          </Link>
        </form>
      )}
    </section>
  );
}
