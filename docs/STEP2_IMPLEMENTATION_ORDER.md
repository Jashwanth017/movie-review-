# Step-2 to Step-3 Build Order

## Why This Order
Backend domain + API contracts should stabilize first, then frontend integration begins. This minimizes broken UI work caused by changing endpoint behavior.

## Execution Sequence
1. Setup backend skeleton (packages, profiles, DB connection, migration tool).
2. Implement auth module (user, role, register/login, JWT security).
3. Implement movie module (entity, repository, service, public endpoints).
4. Implement review module (ownership rules, one-review constraint, aggregates).
5. Implement admin module (movie CRUD, moderation endpoints).
6. Add validation, exception handler, and API response standards.
7. Add backend tests (unit + integration for critical flows).
8. Setup React app structure (routing, API client, auth state).
9. Build movie browse/detail/review UI flows.
10. Build admin UI flows.
11. End-to-end testing and production hardening.
