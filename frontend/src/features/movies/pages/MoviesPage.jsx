import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMovies } from '../api/moviesApi';
import { ErrorState } from '../../../components/common/ErrorState';
import { LoadingState } from '../../../components/common/LoadingState';

export function MoviesPage() {
  const [movies, setMovies] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMovies = async (searchQuery = '') => {
    setLoading(true);
    setError('');
    try {
      const response = await getMovies({ query: searchQuery, page: 0, size: 10 });
      setMovies(response.content || []);
    } catch (err) {
      setError(err.message || 'Failed to load movies');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  const onSubmit = (event) => {
    event.preventDefault();
    fetchMovies(query.trim());
  };

  return (
    <section className="space-y-5">
      <form className="rounded-2xl border border-white/10 bg-slate-900/70 p-3 sm:p-4" onSubmit={onSubmit}>
        <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search movie name..."
          className="w-full rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-slate-100 outline-none ring-0 transition placeholder:text-slate-400 focus:border-cyan-400"
        />
        <button
          type="submit"
          className="rounded-xl bg-cyan-400 px-5 py-2.5 font-bold text-slate-950 transition hover:bg-cyan-300"
        >
          Search
        </button>
        </div>
      </form>

      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={error} /> : null}

      {!loading && !error ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {movies.length ? (
            movies.map((movie) => (
              <Link
                key={movie.id}
                to={`/movies/${movie.id}`}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-slate-900/75 shadow-sm shadow-cyan-900/10 transition hover:-translate-y-1 hover:border-cyan-300/40 hover:shadow-lg hover:shadow-cyan-900/20"
              >
                {movie.posterUrl ? (
                  <img
                    src={movie.posterUrl}
                    alt={`${movie.title} poster`}
                    className="h-72 w-full object-cover"
                    onError={(event) => {
                      event.currentTarget.src =
                        'https://placehold.co/600x900/e2e8f0/334155?text=No+Poster';
                    }}
                  />
                ) : (
                  <div className="flex h-72 items-center justify-center bg-slate-800 text-sm font-semibold text-slate-300">
                    No Poster
                  </div>
                )}

                <div className="space-y-2 p-4">
                  <h3 className="line-clamp-1 text-xl font-bold text-slate-100 group-hover:text-cyan-300">
                    {movie.title}
                  </h3>
                  <p className="text-sm text-slate-400">{movie.releaseYear}</p>
                  <div className="text-sm text-slate-200">
                    <p>
                      <span className="font-semibold text-cyan-200">Genres:</span>{' '}
                      <span className="text-slate-300">{(movie.genres || []).join(', ') || 'N/A'}</span>
                    </p>
                    <p>
                      <span className="font-semibold text-cyan-200">Language:</span>{' '}
                      <span className="text-slate-300">{movie.language || 'N/A'}</span>
                    </p>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <p className="rounded-xl border border-dashed border-white/20 bg-slate-900/60 p-6 text-center text-slate-300 sm:col-span-2 lg:col-span-3">
              No movies found.
            </p>
          )}
        </div>
      ) : null}
    </section>
  );
}
