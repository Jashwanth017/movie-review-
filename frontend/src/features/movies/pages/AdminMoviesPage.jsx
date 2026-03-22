import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../../app/providers/AuthProvider';
import { ErrorState } from '../../../components/common/ErrorState';
import { LoadingState } from '../../../components/common/LoadingState';
import { formatDateTime } from '../../../lib/utils/format';
import { getGenres } from '../../genres/api/genresApi';
import { createMovie, deleteMovie, getMovieById, getMovies, updateMovie } from '../api/moviesApi';

function createEmptyForm() {
  return {
    title: '',
    description: '',
    releaseYear: '',
    language: '',
    runtimeMinutes: '',
    posterUrl: '',
    trailerUrl: '',
    genreIds: []
  };
}

function mapMovieToForm(movie, genresByName) {
  const genreIds = (movie.genres || [])
    .map((genreName) => genresByName.get(genreName))
    .filter((genreId) => genreId !== undefined);

  return {
    title: movie.title || '',
    description: movie.description || '',
    releaseYear: movie.releaseYear ? String(movie.releaseYear) : '',
    language: movie.language || '',
    runtimeMinutes: movie.runtimeMinutes ? String(movie.runtimeMinutes) : '',
    posterUrl: movie.posterUrl || '',
    trailerUrl: movie.trailerUrl || '',
    genreIds
  };
}

export function AdminMoviesPage() {
  const { user, isAuthenticated } = useAuth();
  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState([]);
  const [query, setQuery] = useState('');
  const [form, setForm] = useState(createEmptyForm);
  const [editingMovieId, setEditingMovieId] = useState(null);
  const [showMovieForm, setShowMovieForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [hasSearched, setHasSearched] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingMovieId, setDeletingMovieId] = useState(null);
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const isAdmin = user?.roles?.includes('ROLE_ADMIN') || user?.roles?.includes('ADMIN');
  const genresByName = useMemo(() => new Map(genres.map((genre) => [genre.name, genre.id])), [genres]);

  const loadData = async (searchQuery = '', options = {}) => {
    const { showResults = false } = options;
    setLoading(true);
    setError('');

    try {
      const [moviesResponse, genresResponse] = await Promise.all([
        getMovies({ query: searchQuery, page: 0, size: 10 }),
        getGenres()
      ]);

      setMovies(moviesResponse.content || []);
      setGenres(genresResponse || []);
      setHasSearched(showResults);
    } catch (err) {
      setError(err.message || 'Failed to load admin movies data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData('', { showResults: false });
  }, []);

  const onSearch = async (event) => {
    event.preventDefault();
    await loadData(query.trim(), { showResults: true });
  };

  const onChangeField = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const onToggleGenre = (genreId) => {
    setForm((prev) => ({
      ...prev,
      genreIds: prev.genreIds.includes(genreId) ? prev.genreIds.filter((id) => id !== genreId) : [...prev.genreIds, genreId]
    }));
  };

  const resetForm = () => {
    setForm(createEmptyForm());
    setEditingMovieId(null);
    setShowMovieForm(false);
    setSubmitError('');
  };

  const onOpenCreateMovie = () => {
    setForm(createEmptyForm());
    setEditingMovieId(null);
    setSubmitError('');
    setSuccessMessage('');
    setShowMovieForm(true);
  };

  const onEditMovie = async (movieId) => {
    setSubmitError('');
    setSuccessMessage('');

    try {
      const movie = await getMovieById(movieId);
      setForm(mapMovieToForm(movie, genresByName));
      setEditingMovieId(movieId);
      setShowMovieForm(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(err.message || 'Failed to load movie details');
    }
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setSubmitError('');
    setSuccessMessage('');

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      releaseYear: Number(form.releaseYear),
      language: form.language.trim(),
      runtimeMinutes: form.runtimeMinutes ? Number(form.runtimeMinutes) : null,
      posterUrl: form.posterUrl.trim(),
      trailerUrl: form.trailerUrl.trim(),
      genreIds: form.genreIds
    };

    try {
      if (editingMovieId) {
        await updateMovie(editingMovieId, payload);
        setSuccessMessage('Movie updated.');
      } else {
        await createMovie(payload);
        setSuccessMessage('Movie created.');
      }

      setForm(createEmptyForm());
      setEditingMovieId(null);
      setShowMovieForm(false);
      await loadData(query.trim(), { showResults: hasSearched });
    } catch (err) {
      setSubmitError(err.message || 'Failed to save movie');
    } finally {
      setSaving(false);
    }
  };

  const onDeleteMovie = async (movieId) => {
    setDeletingMovieId(movieId);
    setSubmitError('');
    setSuccessMessage('');

    try {
      await deleteMovie(movieId);
      if (editingMovieId === movieId) {
        resetForm();
      }
      await loadData(query.trim(), { showResults: hasSearched });
      setSuccessMessage('Movie deleted.');
    } catch (err) {
      setSubmitError(err.message || 'Failed to delete movie');
    } finally {
      setDeletingMovieId(null);
    }
  };

  if (!isAuthenticated || !isAdmin) {
    return <ErrorState message="Admin access required." />;
  }

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  return (
    <section className="space-y-6 text-slate-100">
      <div className="space-y-2">
        <h2 className="text-3xl font-black tracking-tight text-white">Admin Movies</h2>
        <p className="text-sm text-slate-300">Search, update, and remove titles from the current movie catalog.</p>
      </div>

      <form className="rounded-2xl border border-white/10 bg-slate-900/70 p-3 sm:p-4" onSubmit={onSearch}>
        <div className="relative flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search admin movie list..."
            className="w-full rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-slate-100 outline-none transition placeholder:text-slate-400 focus:border-cyan-400"
          />
          <button type="submit" className="rounded-xl bg-cyan-400 px-5 py-2.5 font-bold text-slate-950 transition hover:bg-cyan-300">
            Search
          </button>
        </div>
      </form>

      {showMovieForm ? (
        <form className="space-y-4 rounded-2xl border border-white/10 bg-slate-900/70 p-4" onSubmit={onSubmit}>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-xl font-bold text-white">{editingMovieId ? 'Edit Movie' : 'Create Movie'}</h3>
            <button
              type="button"
              onClick={resetForm}
              className="rounded-xl border border-white/15 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/50 hover:text-cyan-200"
            >
              Back
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-slate-300">
              Title
              <input
                name="title"
                value={form.title}
                onChange={onChangeField}
                required
                className="rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-slate-100 outline-none transition focus:border-cyan-400"
              />
            </label>

            <label className="grid gap-2 text-sm font-semibold text-slate-300">
              Release Year
              <input
                name="releaseYear"
                type="number"
                min={1888}
                max={2100}
                value={form.releaseYear}
                onChange={onChangeField}
                required
                className="rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-slate-100 outline-none transition focus:border-cyan-400"
              />
            </label>

            <label className="grid gap-2 text-sm font-semibold text-slate-300">
              Language
              <input
                name="language"
                value={form.language}
                onChange={onChangeField}
                className="rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-slate-100 outline-none transition focus:border-cyan-400"
              />
            </label>

            <label className="grid gap-2 text-sm font-semibold text-slate-300">
              Runtime Minutes
              <input
                name="runtimeMinutes"
                type="number"
                min={1}
                value={form.runtimeMinutes}
                onChange={onChangeField}
                className="rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-slate-100 outline-none transition focus:border-cyan-400"
              />
            </label>
          </div>

          <label className="grid gap-2 text-sm font-semibold text-slate-300">
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={onChangeField}
              rows={5}
              className="rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-slate-100 outline-none transition focus:border-cyan-400"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-2 text-sm font-semibold text-slate-300">
              Poster URL
              <input
                name="posterUrl"
                value={form.posterUrl}
                onChange={onChangeField}
                className="rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-slate-100 outline-none transition focus:border-cyan-400"
              />
            </label>

            <label className="grid gap-2 text-sm font-semibold text-slate-300">
              Trailer URL
              <input
                name="trailerUrl"
                value={form.trailerUrl}
                onChange={onChangeField}
                className="rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-slate-100 outline-none transition focus:border-cyan-400"
              />
            </label>
          </div>

          <div className="space-y-2">
            <p className="text-sm font-semibold text-slate-300">Genres</p>
            <div className="flex flex-wrap gap-2">
              {genres.length ? (
                genres.map((genre) => {
                  const active = form.genreIds.includes(genre.id);
                  return (
                    <button
                      key={genre.id}
                      type="button"
                      onClick={() => onToggleGenre(genre.id)}
                      className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${
                        active
                          ? 'border-cyan-300 bg-cyan-400/20 text-cyan-100'
                          : 'border-white/15 bg-slate-950/70 text-slate-300 hover:border-cyan-300/40 hover:text-cyan-200'
                      }`}
                    >
                      {genre.name}
                    </button>
                  );
                })
              ) : (
                <p className="text-sm text-slate-400">No genres available.</p>
              )}
            </div>
          </div>

          {submitError ? <p className="rounded-lg bg-rose-500/15 px-3 py-2 text-sm font-semibold text-rose-200">{submitError}</p> : null}
          {successMessage ? <p className="rounded-lg bg-emerald-500/15 px-3 py-2 text-sm font-semibold text-emerald-200">{successMessage}</p> : null}

          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-cyan-400 px-5 py-2.5 font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {saving ? 'Saving...' : editingMovieId ? 'Update Movie' : 'Create Movie'}
          </button>
        </form>
      ) : (
        <div className={hasSearched ? 'space-y-3' : 'grid gap-6 lg:grid-cols-[280px_1fr]'}>
          {!hasSearched ? (
            <button
              type="button"
              onClick={onOpenCreateMovie}
              className="flex aspect-square w-full flex-col items-center justify-center rounded-3xl border border-dashed border-cyan-300/40 bg-cyan-500/10 p-6 text-center transition hover:border-cyan-200 hover:bg-cyan-500/15"
            >
              <span className="text-5xl font-light text-cyan-200">+</span>
              <span className="mt-4 text-xl font-bold text-white">Create Movie</span>
              <span className="mt-2 text-sm text-slate-300">Open the movie details form</span>
            </button>
          ) : null}

          <div className="space-y-3">
            <h3 className="text-xl font-bold text-white">Current Movies</h3>
            {submitError ? <p className="rounded-lg bg-rose-500/15 px-3 py-2 text-sm font-semibold text-rose-200">{submitError}</p> : null}
            {successMessage ? <p className="rounded-lg bg-emerald-500/15 px-3 py-2 text-sm font-semibold text-emerald-200">{successMessage}</p> : null}
            {!hasSearched ? (
              <div className="rounded-xl border border-dashed border-white/15 bg-slate-900/50 px-4 py-8 text-center text-slate-400">
                Search for a movie to show results here.
              </div>
            ) : movies.length ? (
              movies.map((movie) => (
                <article key={movie.id} className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="truncate text-lg font-bold text-white">{movie.title}</h4>
                      <p className="text-sm text-slate-400">
                        {movie.releaseYear} · {movie.language || 'Language N/A'} · {movie.runtimeMinutes || '-'} min
                      </p>
                      <p className="mt-2 text-xs text-slate-500">Updated {formatDateTime(movie.updatedAt)}</p>
                    </div>
                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => onEditMovie(movie.id)}
                        className="rounded-xl border border-white/15 px-3 py-2 text-sm font-semibold text-slate-200 transition hover:border-cyan-300/50 hover:text-cyan-200"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteMovie(movie.id)}
                        disabled={deletingMovieId === movie.id}
                        className="rounded-xl border border-rose-400/30 px-3 py-2 text-sm font-semibold text-rose-200 transition hover:border-rose-300 hover:text-rose-100 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {deletingMovieId === movie.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-6 text-slate-300">{movie.genres?.join(', ') || 'No genres assigned.'}</p>
                </article>
              ))
            ) : (
              <div className="rounded-xl border border-dashed border-white/15 bg-slate-900/50 px-4 py-8 text-center text-slate-400">
                No movies found for this search.
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
