import { httpRequest } from '../../../lib/api/httpClient';

export function getReviews(movieId) {
  return httpRequest(`/movies/${movieId}/reviews?page=0&size=10`);
}

export function getReviewStats(movieId) {
  return httpRequest(`/movies/${movieId}/reviews/stats`);
}

export function createReview(movieId, payload) {
  return httpRequest(`/movies/${movieId}/reviews`, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function updateMyReview(movieId, payload) {
  return httpRequest(`/movies/${movieId}/reviews/me`, {
    method: 'PUT',
    body: JSON.stringify(payload)
  });
}

export function deleteMyReview(movieId) {
  return httpRequest(`/movies/${movieId}/reviews/me`, {
    method: 'DELETE'
  });
}

export function hideReview(reviewId) {
  return httpRequest(`/admin/reviews/${reviewId}/hide`, {
    method: 'PATCH'
  });
}
