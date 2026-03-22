# Backend Setup

## Run locally
1. Start MySQL and create DB `movie_platform`.
2. Configure env vars `SQL_PASS`, `JWT_SECRET`, and optionally `JWT_EXPIRATION_MS`.
3. Review config in `src/main/resources/application.properties`.
4. Run:
   - `mvn spring-boot:run`

## Test
- `mvn test`

## MVP Seed Data
Flyway migration `V3__seed_mvp_data.sql` seeds:
- Admin user: `admin@moviereview.com` / `Admin@123`
- Genres: Action, Drama, Sci-Fi, Thriller
- Movies: Inception, Interstellar, The Dark Knight

After starting the app, login at `POST /api/v1/auth/login` to get admin token and test admin APIs.
