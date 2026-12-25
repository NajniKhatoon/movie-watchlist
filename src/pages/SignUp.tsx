import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import FormField from '../components/FormField';
import { messageOf } from '../hooks/useMovies';
import { register } from '../services/authService';
import { useAuthStore } from '../store/authStore';
import { PASSWORD_RULES, validateSignUp } from '../utils/validation';

const FIELDS = [
  ['username', 'Username', 'text', 'username'],
  ['email', 'Email', 'email', 'email'],
  ['password', 'Password', 'password', 'new-password'],
  ['confirm', 'Confirm password', 'password', 'new-password'],
] as const;

export default function SignUp() {
  const signIn = useAuthStore((s) => s.signIn);
  const navigate = useNavigate();
  const [values, setValues] = useState({ username: '', email: '', password: '', confirm: '' });
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const errors = validateSignUp(values.username, values.email, values.password, values.confirm);
  const invalid = Object.keys(errors).length > 0;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (invalid || busy) return;
    setBusy(true);
    setError(null);
    try {
      await register(values.username.trim(), values.email.trim(), values.password);
      await signIn(values.username.trim(), values.password);
      navigate('/movies', { replace: true });
    } catch (err) {
      setError(messageOf(err));
      setBusy(false);
    }
  }

  return (
    <div className="page narrow">
      <h1>Create an account</h1>
      <p className="notice">This is a demo. Don’t use a password you use anywhere else.</p>
      <form className="form" onSubmit={handleSubmit} noValidate>
        {FIELDS.map(([name, label, type, auto]) => (
          <FormField key={name} id={name} label={label} error={touched[name] ? errors[name] : undefined}>
            {(p) => (
              <input {...p} type={type} autoComplete={auto} value={values[name]}
                onChange={(e) => setValues({ ...values, [name]: e.target.value })}
                onBlur={() => setTouched({ ...touched, [name]: true })} />
            )}
          </FormField>
        ))}
        <ul className="rules">
          {PASSWORD_RULES.map(([label, rule]) => {
            const met = rule.test(values.password);
            return <li key={label} className={met ? 'met' : ''}>{met ? '✓' : '○'} {label}</li>;
          })}
        </ul>
        {error && <ErrorMessage message={error} />}
        <button type="submit" className="btn btn-primary" disabled={invalid || busy}>{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p><Link to="/login">I already have an account</Link></p>
    </div>
  );
}
