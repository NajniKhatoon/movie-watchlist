import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ErrorMessage from '../components/ErrorMessage';
import FormField from '../components/FormField';
import { messageOf } from '../hooks/useMovies';
import { useAuthStore } from '../store/authStore';
import { validateLogin } from '../utils/validation';

export default function Login() {
  const signIn = useAuthStore((s) => s.signIn);
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/movies';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState({ username: false, password: false });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const errors = validateLogin(username, password);
  const invalid = Boolean(errors.username || errors.password);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (invalid || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await signIn(username.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(messageOf(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="page narrow">
      <h1>Login</h1>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <FormField id="username" label="Username" error={touched.username ? errors.username : undefined}>
          {(p) => (
            <input {...p} type="text" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} onBlur={() => setTouched((t) => ({ ...t, username: true }))} />
          )}
        </FormField>
        <FormField id="password" label="Password" error={touched.password ? errors.password : undefined}>
          {(p) => (
            <input {...p} type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} onBlur={() => setTouched((t) => ({ ...t, password: true }))} />
          )}
        </FormField>
        {error && <ErrorMessage message={error} />}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '1.5rem' }}>
          <button type="submit" className="btn btn-primary" disabled={invalid || submitting}>
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span>New here?</span>
            <Link className="btn" to="/signup">Sign up</Link>
          </div>
        </div>
      </form>
    </div>
  );
}
