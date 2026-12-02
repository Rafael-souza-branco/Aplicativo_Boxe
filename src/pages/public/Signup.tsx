import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import Field from '../../components/ui/Field';
import { ROUTES } from '../../lib/routes';
import { signUp } from '../../services/authService';
import { validateEmail, validateName, validatePassword, validatePasswordMatch } from '../../utils/validation';

type Errors = Partial<Record<'name' | 'email' | 'password' | 'confirm', string | null>>;

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next: Errors = {
      name: validateName(name),
      email: validateEmail(email),
      password: validatePassword(password),
      confirm: validatePasswordMatch(password, confirm),
    };
    setErrors(next);
    setFormError(null);
    if (Object.values(next).some(Boolean)) return;

    setSubmitting(true);
    const result = await signUp(name, email, password);
    setSubmitting(false);
    if (result.ok) setSentTo(email.trim());
    else setFormError(result.message);
  }

  if (sentTo) {
    return (
      <section>
        <h1 className="text-4xl font-bold">Confirme seu e-mail</h1>
        <div className="mt-6 space-y-4">
          <Alert tone="success">
            Se o cadastro for possível, enviamos um link de confirmação para <strong>{sentTo}</strong>. Abra o e-mail, confirme e depois entre.
          </Alert>
          <p className="text-sm text-steel">Não chegou? Veja a caixa de spam.</p>
          <Link className="text-sm underline" to={ROUTES.login}>
            Ir para o login
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section>
      <h1 className="text-4xl font-bold">Criar conta</h1>
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {formError && <Alert tone="error">{formError}</Alert>}
        <Field label="Nome completo" autoComplete="name" value={name} onChange={setName} error={errors.name} />
        <Field label="E-mail" type="email" autoComplete="email" inputMode="email" value={email} onChange={setEmail} error={errors.email} />
        <Field
          label="Senha"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          error={errors.password}
          hint="Ao menos 8 caracteres, com letras e números."
        />
        <Field label="Confirmar senha" type="password" autoComplete="new-password" value={confirm} onChange={setConfirm} error={errors.confirm} />
        <Button type="submit" loading={submitting}>
          Criar conta
        </Button>
      </form>
      <p className="mt-6 text-sm text-steel">
        Já tem conta?{' '}
        <Link className="text-white underline" to={ROUTES.login}>
          Entrar
        </Link>
      </p>
    </section>
  );
}
