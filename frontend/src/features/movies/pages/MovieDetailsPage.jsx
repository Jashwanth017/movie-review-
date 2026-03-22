import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getMovieById } from '../api/moviesApi';
import { createReview, deleteMyReview, getReviews, getReviewStats, updateMyReview } from '../../reviews/api/reviewsApi';
import { useAuth } from '../../../app/providers/AuthProvider';
import { LoadingState } from '../../../components/common/LoadingState';
import { ErrorState } from '../../../components/common/ErrorState';
import { formatDateTime, formatRelativeTime } from '../../../lib/utils/format';

function getYouTubeEmbedUrl(url) {
  if (!url) {
    return null;
  }

  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();

    if (host.includes('youtube.com')) {
      const id = parsed.searchParams.get('v');
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }

    if (host === 'youtu.be') {
      const id = parsed.pathname.replace('/', '');
      return id ? `https://www.youtube.com/embed/${id}` : null;
    }
  } catch {
    return null;
  }

  return null;
}

function getReviewInitials(name) {
  if (!name) {
    return 'U';
  }

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'U';
}

export function MovieDetailsPage() {
  const { movieId } = useParams();
  const { isAuthenticated, user } = useAuth();

  const [movie, setMovie] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [reviewForm, setReviewForm] = useState({
    rating: 8,
    reviewText: ''
  });
  const [reviewError, setReviewError] = useState('');
  const [savingReview, setSavingReview] = useState(false);
  const [posterBroken, setPosterBroken] = useState(false);
  const trailerEmbedUrl = getYouTubeEmbedUrl(movie?.trailerUrl);

  const myReview = useMemo(() => {
    if (!user) {
      return null;
    }
    return reviews.find((review) => review.userId === user.id) || null;
  }, [reviews, user]);

  const loadMovieData = async () => {
    setLoading(true);
    setError('');
    try {
      const [movieRes, reviewsRes, statsRes] = await Promise.all([
        getMovieById(movieId),
        getReviews(movieId),
        getReviewStats(movieId)
      ]);
      setMovie(movieRes);
      setReviews(reviewsRes.content || []);
      setStats(statsRes);
    } catch (err) {
      setError(err.message || 'Failed to load movie details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    loadMovieData();
    setPosterBroken(false);
  }, [movieId]);

  useEffect(() => {
    if (myReview) {
      setReviewForm({
        rating: myReview.rating,
        reviewText: myReview.reviewText
      });
    }
  }, [myReview]);

  const onChangeReview = (event) => {
    const { name, value } = event.target;
    setReviewForm((prev) => ({
      ...prev,
      [name]: name === 'rating' ? Number(value) : value
    }));
  };

  const onSubmitReview = async (event) => {
    event.preventDefault();
    setReviewError('');
    setSavingReview(true);
    try {
      const payload = {
        rating: Number(reviewForm.rating),
        reviewText: reviewForm.reviewText
      };
      if (myReview) {
        await updateMyReview(movieId, payload);
      } else {
        await createReview(movieId, payload);
      }
      await loadMovieData();
    } catch (err) {
      setReviewError(err.message || 'Failed to save review');
    } finally {
      setSavingReview(false);
    }
  };

  const onDeleteReview = async () => {
    setReviewError('');
    setSavingReview(true);
    try {
      await deleteMyReview(movieId);
      setReviewForm({ rating: 8, reviewText: '' });
      await loadMovieData();
    } catch (err) {
      setReviewError(err.message || 'Failed to delete review');
    } finally {
      setSavingReview(false);
    }
  };

  if (loading) {
    return <LoadingState />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  return (
    <section className="space-y-5 text-slate-100">
      <div className="grid gap-4 rounded-2xl border border-white/10 bg-slate-900/60 p-4 md:grid-cols-[240px_1fr]">
        <div>
          {movie.posterUrl && !posterBroken ? (
            <img
              className="h-[340px] w-full rounded-xl border border-white/10 object-cover"
              src={movie.posterUrl}
              alt={`${movie.title} poster`}
              onError={() => setPosterBroken(true)}
            />
          ) : (
            <div className="grid h-[340px] place-items-center rounded-xl border border-dashed border-white/20 bg-slate-950/50 text-sm font-semibold text-slate-400">
              No Poster
            </div>
          )}
        </div>

        <div className="space-y-3">
          <p className="inline-block rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-cyan-200">
            Movie Details
          </p>
          <h2 className="text-3xl font-black tracking-tight text-white">{movie.title}</h2>
          <p className="text-slate-300">{movie.description || 'No description provided.'}</p>

          <div className="grid gap-2 text-sm text-slate-200 sm:grid-cols-2">
            <span className="rounded-lg bg-white/5 px-3 py-2">Year: {movie.releaseYear}</span>
            <span className="rounded-lg bg-white/5 px-3 py-2">Language: {movie.language || '-'}</span>
            <span className="rounded-lg bg-white/5 px-3 py-2">Runtime: {movie.runtimeMinutes || '-'} min</span>
            <span className="rounded-lg bg-white/5 px-3 py-2">Genres: {(movie.genres || []).join(', ') || '-'}</span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-cyan-300/20 bg-cyan-500/10 px-4 py-3 text-cyan-100">
        <strong>Average Rating:</strong> {stats?.averageRating?.toFixed(2) || '0.00'} | <strong>Reviews:</strong>{' '}
        {stats?.reviewCount || 0}
      </div>

      <div className="space-y-2">
        <h3 className="text-xl font-bold text-white">Trailer</h3>
        {movie.trailerUrl ? (
          trailerEmbedUrl ? (
            <div className="overflow-hidden rounded-xl border border-white/10 bg-black">
              <iframe
                className="h-[240px] w-full md:h-[420px]"
                src={trailerEmbedUrl}
                title={`${movie.title} trailer`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
          ) : (
            <a
              className="inline-block rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 transition hover:bg-cyan-400"
              href={movie.trailerUrl}
              target="_blank"
              rel="noreferrer"
            >
              Watch Trailer
            </a>
          )
        ) : (
          <div className="rounded-xl border border-dashed border-white/20 bg-slate-900/50 px-4 py-10 text-center text-slate-400">
            Trailer not added for this movie.
          </div>
        )}
      </div>

      {isAuthenticated ? (
        <form className="grid gap-3 rounded-2xl border border-white/10 bg-slate-900/70 p-4" onSubmit={onSubmitReview}>
          <h3 className="text-xl font-bold text-white">{myReview ? 'Update Your Review' : 'Write a Review'}</h3>

          <label htmlFor="rating" className="text-sm font-semibold text-slate-300">
            Rating (1-10)
          </label>
          <input
            id="rating"
            name="rating"
            type="number"
            min={1}
            max={10}
            value={reviewForm.rating}
            onChange={onChangeReview}
            required
            className="rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-slate-100 outline-none transition focus:border-cyan-400"
          />

          <label htmlFor="reviewText" className="text-sm font-semibold text-slate-300">
            Review Text
          </label>
          <textarea
            id="reviewText"
            name="reviewText"
            minLength={20}
            maxLength={2000}
            value={reviewForm.reviewText}
            onChange={onChangeReview}
            placeholder="Write at least 20 characters"
            required
            className="min-h-32 rounded-xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-slate-100 outline-none transition focus:border-cyan-400"
          />

          {reviewError ? <p className="rounded-lg bg-rose-500/15 px-3 py-2 text-sm font-semibold text-rose-200">{reviewError}</p> : null}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={savingReview}
              className="rounded-xl bg-cyan-400 px-4 py-2.5 font-bold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {savingReview ? 'Saving...' : myReview ? 'Update Review' : 'Submit Review'}
            </button>
            {myReview ? (
              <button
                type="button"
                className="rounded-xl border border-white/15 px-4 py-2.5 font-semibold text-slate-200 transition hover:border-rose-400/70 hover:text-rose-200"
                onClick={onDeleteReview}
                disabled={savingReview}
              >
                Delete My Review
              </button>
            ) : null}
          </div>
        </form>
      ) : (
        <p className="rounded-xl border border-white/10 bg-slate-900/70 px-4 py-3 text-slate-300">Please login to add your review.</p>
      )}

      <div className="space-y-3">
        <h3 className="text-xl font-bold text-white">Reviews</h3>
        {reviews.length ? (
          <div className="space-y-3">
            {reviews.map((review) => {
              const relativeUpdatedAt = formatRelativeTime(review.updatedAt);
              const wasEdited = review.createdAt && review.updatedAt && review.createdAt !== review.updatedAt;

              return (
                <article
                  key={review.id}
                  className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 shadow-[0_16px_40px_rgba(15,23,42,0.22)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-cyan-500/15 text-sm font-bold text-cyan-200">
                        {getReviewInitials(review.userName)}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-base font-semibold text-white">{review.userName}</p>
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                          <span>{relativeUpdatedAt}</span>
                          <span>{formatDateTime(review.updatedAt)}</span>
                          {wasEdited ? <span className="text-cyan-300">Edited</span> : <span>Posted</span>}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0 rounded-full bg-amber-400/15 px-3 py-1 text-sm font-bold text-amber-200">
                      Star {review.rating}/10
                    </div>
                  </div>

                  <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-200">
                    {review.reviewText || 'No review text provided.'}
                  </p>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-white/15 bg-slate-900/50 px-4 py-8 text-center text-slate-400">
            No reviews yet.
          </div>
        )}
      </div>
    </section>
  );
}
