import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { register } from '../api/authApi';
import { useAuth } from '../../../app/providers/AuthProvider';
import { ROUTES } from '../../../lib/constants/routes';
import { AuthSessionTable } from '../components/AuthSessionTable';
import { AuthSwitchTabs } from '../components/AuthSwitchTabs';

export function RegisterPage() {
  const navigate = useNavigate();
  const { login: setAuth, user } = useAuth();
  const [form, setForm] = useState({
    name: '',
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
      const response = await register({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        password: form.password
      });
      setAuth(response);
      navigate(ROUTES.PROFILE);
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-slate-900/70 p-5 sm:p-7">
      <AuthSwitchTabs />
      <h2 className="text-3xl font-black tracking-tight text-white">Register</h2>

      <form className="mt-5 grid gap-3" onSubmit={onSubmit}>
        <label htmlFor="register-name" className="text-sm font-semibold text-slate-300">
          Name
        </label>
        <input
          id="register-name"
          name="name"
          type="text"
          minLength={2}
          maxLength={120}
          required
          value={form.name}
          onChange={onChange}
          placeholder="John Reviewer"
          className="rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-slate-100 outline-none transition focus:border-cyan-400"
        />

        <label htmlFor="register-email" className="text-sm font-semibold text-slate-300">
          Email
        </label>
        <input
          id="register-email"
          name="email"
          type="email"
          required
          value={form.email}
          onChange={onChange}
          placeholder="john@example.com"
          className="rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-slate-100 outline-none transition focus:border-cyan-400"
        />

        <label htmlFor="register-password" className="text-sm font-semibold text-slate-300">
          Password
        </label>
        <input
          id="register-password"
          name="password"
          type="password"
          minLength={8}
          maxLength={100}
          required
          value={form.password}
          onChange={onChange}
          placeholder="At least 8 characters"
          className="rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-slate-100 outline-none transition focus:border-cyan-400"
        />

        {error ? <p className="rounded-lg bg-rose-500/15 px-3 py-2 text-sm font-semibold text-rose-200">{error}</p> : null}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 rounded-xl bg-cyan-400 px-5 py-2.5 font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? 'Creating account...' : 'Register'}
        </button>
      </form>

      <AuthSessionTable user={user} />
    </section>
  );
}
