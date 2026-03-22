import { Link } from 'react-router-dom';
import { ROUTES } from '../../../lib/constants/routes';

export function HomePage() {
  return (
    <section className="relative overflow-hidden rounded-3xl border border-cyan-400/20 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950 p-6 sm:p-10">
      <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-cyan-400/20 blur-3xl" />
      <div className="absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-lime-300/10 blur-3xl" />

      <div className="relative z-10 max-w-2xl space-y-4">
        <p className="inline-block rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-cyan-200">
          Discover • Review • Share
        </p>
        <h2 className="text-3xl font-black tracking-tight text-white sm:text-5xl">
          Your cinema journal with trailer-first movie cards
        </h2>
        <p className="text-slate-300">
          Explore the catalog, watch trailers, rate movies from 1 to 10, and manage your reviews in one place.
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            to={ROUTES.MOVIES}
            className="rounded-xl bg-cyan-400 px-5 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-cyan-300"
          >
            Browse Movies
          </Link>
          <Link
            to={ROUTES.REGISTER}
            className="rounded-xl border border-white/20 px-5 py-2.5 text-sm font-semibold text-slate-100 transition hover:border-cyan-300/70 hover:text-cyan-200"
          >
            Create Account
          </Link>
        </div>
      </div>
    </section>
  );
}
