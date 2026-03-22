# API Smoke Checklist (MVP)

Use this checklist after starting backend (`mvn spring-boot:run`) on `http://localhost:8080`.

## 1. Login as seeded admin
Request:
```bash
curl -s -X POST http://localhost:8080/api/v1/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@moviereview.com","password":"Admin@123"}'
```
Expected:
- HTTP `200`
- Response contains `accessToken`

Save token as `ADMIN_TOKEN`.

## 2. Public genres endpoint
Request:
```bash
curl -i http://localhost:8080/api/v1/genres
```
Expected:
- HTTP `200`
- List includes seeded genres (`Action`, `Drama`, `Sci-Fi`, `Thriller`)

## 3. Create new genre (admin)
Request:
```bash
curl -i -X POST http://localhost:8080/api/v1/admin/genres \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"name":"Mystery"}'
```
Expected:
- HTTP `201`

## 4. Public movie listing with pagination
Request:
```bash
curl -i "http://localhost:8080/api/v1/movies?page=0&size=3"
```
Expected:
- HTTP `200`
- Returns paged content

## 5. Register a normal user
Request:
```bash
curl -i -X POST http://localhost:8080/api/v1/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"name":"reviewer","email":"reviewer1@test.com","password":"Password@123"}'
```
Expected:
- HTTP `201`
- Returns token + user info

Save token as `USER_TOKEN`.

## 6. User adds review to a movie
Pick one `movieId` from step 4.

Request:
```bash
curl -i -X POST http://localhost:8080/api/v1/movies/{movieId}/reviews \
  -H "Authorization: Bearer USER_TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{"rating":9,"reviewText":"Excellent movie with strong story and performances"}'
```
Expected:
- HTTP `201`

## 7. Verify one-review-per-user rule
Send same request again for same user/movie.
Expected:
- HTTP `400`

## 8. Public review stats
Request:
```bash
curl -i http://localhost:8080/api/v1/movies/{movieId}/reviews/stats
```
Expected:
- HTTP `200`
- `reviewCount >= 1`

## 9. Admin moderates review
Pick `reviewId` from step 6 response.

Hide:
```bash
curl -i -X PATCH http://localhost:8080/api/v1/admin/reviews/{reviewId}/hide \
  -H "Authorization: Bearer ADMIN_TOKEN"
```
Expected:
- HTTP `200`

Unhide:
```bash
curl -i -X PATCH http://localhost:8080/api/v1/admin/reviews/{reviewId}/unhide \
  -H "Authorization: Bearer ADMIN_TOKEN"
```
Expected:
- HTTP `200`

## 10. Authorization checks
- Call admin endpoint with `USER_TOKEN` -> expect `403`.
- Call review write endpoint without token -> expect `401`.

