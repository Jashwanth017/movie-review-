import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../providers/AuthProvider';
import { ROUTES } from '../../lib/constants/routes';

export function AppLayout() {
  const navigate = useNavigate();
  const { isAuthenticated, user, logout } = useAuth();
  const isAdmin = user?.roles?.includes('ROLE_ADMIN') || user?.roles?.includes('ADMIN');

  const handleLogout = () => {
    logout();
    navigate(ROUTES.HOME);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
        <header className="sticky top-3 z-20 mb-6 rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 backdrop-blur">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="bg-gradient-to-r from-cyan-300 via-teal-300 to-lime-200 bg-clip-text text-2xl font-black tracking-tight text-transparent">
              Movie Review Platform
            </h1>

            <nav className="flex flex-wrap items-center gap-2">
              <Link
                to={ROUTES.HOME}
                className="rounded-full border border-white/10 px-3 py-1.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/70 hover:text-cyan-200"
              >
                Home
              </Link>
              <Link
                to={ROUTES.MOVIES}
                className="rounded-full border border-white/10 px-3 py-1.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/70 hover:text-cyan-200"
              >
                Movies
              </Link>
              <Link
                to={ROUTES.GENRES}
                className="rounded-full border border-white/10 px-3 py-1.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/70 hover:text-cyan-200"
              >
                Genres
              </Link>
              <Link
                to={ROUTES.PROFILE}
                className="rounded-full border border-white/10 px-3 py-1.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/70 hover:text-cyan-200"
              >
                Profile
              </Link>
              {isAuthenticated && isAdmin ? (
                <Link
                  to={ROUTES.ADMIN_MOVIES}
                  className="rounded-full bg-cyan-500/20 px-3 py-1.5 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-500/30 hover:text-white"
                >
                  Admin
                </Link>
              ) : null}
              {isAuthenticated && user ? (
                <span className="rounded-full bg-cyan-500/15 px-3 py-1.5 text-xs font-semibold text-cyan-200">
                  {user.name}
                </span>
              ) : null}
              {isAuthenticated ? (
                <button
                  type="button"
                  className="rounded-full bg-rose-500/90 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-rose-500"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              ) : (
                <Link
                  to={ROUTES.LOGIN}
                  className="rounded-full bg-cyan-500 px-3 py-1.5 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                >
                  Login
                </Link>
              )}
            </nav>
          </div>
        </header>

        <main className="rounded-3xl border border-white/10 bg-slate-900/70 p-4 shadow-2xl shadow-cyan-900/10 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
