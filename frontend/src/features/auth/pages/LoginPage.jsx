import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../api/authApi';
import { useAuth } from '../../../app/providers/AuthProvider';
import { ROUTES } from '../../../lib/constants/routes';
import { AuthSessionTable } from '../components/AuthSessionTable';
import { AuthSwitchTabs } from '../components/AuthSwitchTabs';

export function LoginPage() {
  const navigate = useNavigate();
  const { login: setAuth, user, logout } = useAuth();
  const [form, setForm] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await login({
        email: form.email.trim().toLowerCase(),
        password: form.password
      });
      setAuth(response);
      navigate(ROUTES.PROFILE);
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-slate-900/70 p-5 sm:p-7">
      <AuthSwitchTabs />
      <h2 className="text-3xl font-black tracking-tight text-white">Login</h2>

      <form className="mt-5 grid gap-3" onSubmit={onSubmit}>
        <label htmlFor="login-email" className="text-sm font-semibold text-slate-300">
          Email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          required
          value={form.email}
          onChange={onChange}
          placeholder="admin@moviereview.com"
          className="rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-slate-100 outline-none transition focus:border-cyan-400"
        />

        <label htmlFor="login-password" className="text-sm font-semibold text-slate-300">
          Password
        </label>
        <input
          id="login-password"
          name="password"
          type="password"
          required
          value={form.password}
          onChange={onChange}
          placeholder="Enter password"
          className="rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-slate-100 outline-none transition focus:border-cyan-400"
        />

        {error ? <p className="rounded-lg bg-rose-500/15 px-3 py-2 text-sm font-semibold text-rose-200">{error}</p> : null}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-xl bg-cyan-400 px-5 py-2.5 font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? 'Signing in...' : 'Login'}
        </button>
      </form>

      <div className="mt-3">
        <button
          type="button"
          className="rounded-lg border border-white/15 px-3 py-1.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/70 hover:text-cyan-200"
          onClick={logout}
        >
          Clear Session
        </button>
      </div>

      <AuthSessionTable user={user} />
    </section>
  );
}
