import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Field from '../../components/ui/Field';
import { ROUTES } from '../../lib/routes';
import { signIn } from '../../services/authService';
import { validateEmail } from '../../utils/validation';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string | null; password?: string | null }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next = { email: validateEmail(email), password: password ? null : 'Informe sua senha.' };
    setErrors(next);
    setFormError(null);
    if (next.email || next.password) return;

    setSubmitting(true);
    const result = await signIn(email, password);
    setSubmitting(false);
    // Em caso de sucesso, a proteção de rotas leva a pessoa para a tela do seu perfil.
    if (!result.ok) setFormError(result.message);
  }

  return (
    <section>
      <h1 className="text-4xl font-bold">Entrar</h1>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {formError && <Alert tone="error">{formError}</Alert>}
        <Field label="E-mail" type="email" autoComplete="email" inputMode="email" value={email} onChange={setEmail} error={errors.email} />
        <Field label="Senha" type="password" autoComplete="current-password" value={password} onChange={setPassword} error={errors.password} />
        <Button type="submit" loading={submitting}>
          Entrar
        </Button>
      </form>
      <div className="mt-6 space-y-3 text-sm">
        <p>
          <Link className="underline" to={ROUTES.forgotPassword}>
            Esqueci minha senha
          </Link>
        </p>
        <p className="text-steel">
          Ainda não tem conta?{' '}
          <Link className="text-white underline" to={ROUTES.signup}>
            Criar conta
          </Link>
        </p>
      </div>
    </section>
  );
}
