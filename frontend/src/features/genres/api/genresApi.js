import { httpRequest } from '../../../lib/api/httpClient';

export function getGenres() {
  return httpRequest('/genres');
}

export function createGenre(payload) {
  return httpRequest('/admin/genres', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}
