import { httpRequest } from '../../../lib/api/httpClient';

export function getMovies({ query = '', page = 0, size = 10 } = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  params.set('size', String(size));
  if (query) {
    params.set('query', query);
  }

  const search = `?${params.toString()}`;
  return httpRequest(`/movies${search}`);
}

export function getMovieById(movieId) {
  return httpRequest(`/movies/${movieId}`);
}

export function createMovie(payload) {
  return httpRequest('/admin/movies', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function updateMovie(movieId, payload) {
  return httpRequest(`/admin/movies/${movieId}`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  });
}

export function deleteMovie(movieId) {
  return httpRequest(`/admin/movies/${movieId}`, {
    method: 'DELETE'
  });
}
