import { httpRequest } from '../../../lib/api/httpClient';

export function register(payload) {
  return httpRequest('/auth/register', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify(payload)
  });
}

export function login(payload) {
  return httpRequest('/auth/login', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify(payload)
  });
}

export function refreshSession(payload) {
  return httpRequest('/auth/refresh', {
    method: 'POST',
    skipAuth: true,
    body: JSON.stringify(payload)
  });
}
