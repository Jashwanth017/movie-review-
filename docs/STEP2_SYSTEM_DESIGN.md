# Step 2: System Design (Architecture + Data + API)

## 1. Why Step 2 Comes Before Coding
System design reduces rework. Once entities, API contracts, and role boundaries are fixed, backend and frontend can be built in parallel with fewer integration failures.

## 2. Proposed Architecture
- Frontend: React SPA.
- Backend: Spring Boot REST API.
- Database: PostgreSQL.
- Auth: Spring Security + JWT (recommended for stateless APIs).
- Build/Deploy: FE and BE deployed independently.

### Request Flow
1. User interacts with React UI.
2. React calls REST endpoints on Spring Boot API.
3. API validates input and role permissions.
4. Service layer executes business rules.
5. Repository layer persists/queries PostgreSQL.
6. API returns DTO responses to React.

### Layering Rule (Backend)
- Controller: HTTP + request/response mapping.
- Service: business logic and transaction boundaries.
- Repository: persistence only.
- Entity: JPA-mapped database model.
- DTO: external contract for APIs.

## 3. Core Modules
- `auth`: registration/login, token issuing, role checks.
- `users`: profile basics and user lookups.
- `movies`: catalog CRUD + search/filter.
- `reviews`: review/rating CRUD and ownership rules.
- `admin`: moderation and privileged operations.

## 4. Data Model (High-Level)
Entities:
- User
- Role
- Movie
- Genre
- MovieGenre (join table)
- Review

Relationships:
- User (1) -> (N) Review
- Movie (1) -> (N) Review
- Movie (N) <-> (N) Genre via MovieGenre
- User (N) <-> (N) Role via UserRole (optional join table if multi-role)

## 5. Business Rules (Must Enforce)
1. Email must be unique.
2. One review per user per movie.
3. Rating range is 1-10.
4. Only owner can edit/delete own review.
5. Only ADMIN can movie CRUD and moderation actions.
6. Hidden/deleted reviews excluded from public aggregates.

## 6. API Design Conventions
- Base path: `/api/v1`.
- JSON request/response.
- Pagination: `page`, `size`, `sort`.
- Error shape:
  - `timestamp`
  - `status`
  - `error`
  - `message`
  - `path`
  - `fieldErrors` (optional)

## 7. Security Design
- Public endpoints: movie browse/search/detail and public reviews.
- Authenticated endpoints: create/update/delete own review.
- Admin endpoints: movie CRUD, moderation, admin-only lists.
- Password hashing: BCrypt.
- JWT includes user ID + roles.

## 8. Query and Index Strategy
Create indexes for:
- `movies(title)` for search.
- `movies(release_year)` for filter.
- `reviews(movie_id)` for detail page loading.
- `reviews(user_id, movie_id)` unique index for one-review rule.

## 9. Step-2 Output
By end of Step 2, you should have:
1. Architecture alignment (this file).
2. DB schema draft (`STEP2_DB_SCHEMA.sql`).
3. API contract draft (`STEP2_API_CONTRACT.md`).
4. Build order (`STEP2_IMPLEMENTATION_ORDER.md`).
