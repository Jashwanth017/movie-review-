import { Link } from 'react-router-dom';
import { useAuth } from '../../../app/providers/AuthProvider';
import { ROUTES } from '../../../lib/constants/routes';
import { AuthSessionTable } from '../components/AuthSessionTable';

export function ProfilePage() {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated || !user) {
    return (
      <section className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-slate-900/70 p-5 sm:p-7">
        <h2 className="text-3xl font-black tracking-tight text-white">Profile</h2>
        <p className="mt-2 text-slate-300">Please login to view your profile details.</p>
        <Link
          to={ROUTES.LOGIN}
          className="mt-4 inline-block rounded-xl bg-cyan-400 px-5 py-2.5 font-bold text-slate-950 transition hover:bg-cyan-300"
        >
          Go to Login
        </Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-2xl rounded-3xl border border-white/10 bg-slate-900/70 p-5 sm:p-7">
      <h2 className="text-3xl font-black tracking-tight text-white">Profile</h2>
      <p className="mt-2 text-slate-300">Your account information.</p>
      <AuthSessionTable user={user} />
    </section>
  );
}
