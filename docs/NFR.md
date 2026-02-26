# Non-Functional Requirements (NFR)

## Performance
1. p95 response time for movie listing/search < 500 ms under normal load.
2. p95 response time for movie detail < 700 ms.
3. Pagination mandatory for list endpoints.

## Security
1. Password hashing with BCrypt.
2. Role-based authorization for admin endpoints.
3. Input validation on all write endpoints.
4. Basic protections: CORS policy, request size limits, sanitized error messages.

## Reliability
1. Centralized exception handling with consistent error schema.
2. DB constraints enforce core integrity (unique email, one review per user/movie).
3. Daily backup policy for production DB.

## Maintainability
1. Layered backend architecture (controller/service/repository).
2. DTO-based API contracts (no direct entity exposure).
3. Basic code quality checks in CI.

## Observability
1. Structured logs with request IDs.
2. Health endpoint for liveness/readiness.
3. Error tracking for failed requests.

## Scalability
1. Stateles API design for horizontal scaling.
2. Query/index design for search and filter fields.

## Compliance and Privacy
1. Store minimal user data required for product function.
2. Mask sensitive data in logs.
