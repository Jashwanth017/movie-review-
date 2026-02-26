# Step-2 API Contract Draft

Base URL: `/api/v1`

## Auth
1. `POST /auth/register`
- Request: `name, email, password`
- Response: `id, name, email`

2. `POST /auth/login`
- Request: `email, password`
- Response: `accessToken, tokenType, expiresIn, user`

## Movies (Public)
1. `GET /movies?page=0&size=20&sort=releaseYear,desc&query=inception&genre=Sci-Fi&year=2010`
- Response: paginated movie cards

2. `GET /movies/{movieId}`
- Response: detailed movie object + aggregates

3. `GET /movies/{movieId}/reviews?page=0&size=10`
- Response: paginated active reviews

## Reviews (Authenticated USER)
1. `POST /movies/{movieId}/reviews`
- Create current user review for movie

2. `PUT /movies/{movieId}/reviews/me`
- Update current user review

3. `DELETE /movies/{movieId}/reviews/me`
- Delete current user review

## Admin Movies (ADMIN)
1. `POST /admin/movies`
2. `PUT /admin/movies/{movieId}`
3. `DELETE /admin/movies/{movieId}`

## Admin Moderation (ADMIN)
1. `PATCH /admin/reviews/{reviewId}/hide`
2. `PATCH /admin/reviews/{reviewId}/unhide`
3. `DELETE /admin/reviews/{reviewId}`

## Standard Error Response
{
  "timestamp": "2026-02-26T12:34:56Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "path": "/api/v1/auth/register",
  "fieldErrors": [
    { "field": "email", "message": "must be a well-formed email address" }
  ]
}
