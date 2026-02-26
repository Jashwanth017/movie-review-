# Acceptance Criteria

## Authentication
1. User can register with unique email + password.
2. Password must meet minimum length and complexity rule.
3. Login returns valid authenticated session/token.
4. Unauthorized users cannot access protected endpoints.

## Movie Listing and Search
1. Movie list endpoint returns paginated results.
2. Search by title is case-insensitive and partial-match enabled.
3. Genre and year filters can be combined.
4. API response includes averageRating and reviewCount for each movie card.

## Movie Detail
1. Detail endpoint returns movie metadata, aggregate rating, and paginated reviews.
2. Missing movie ID returns 404.

## Review and Rating
1. Only authenticated users can create review/rating.
2. One user can have only one review per movie.
3. Rating is required and within 1-10.
4. Review text length: 20-2000 characters.
5. User can edit/delete only own review.
6. Aggregate rating recalculates after create/update/delete.

## Admin Operations
1. Only ADMIN role can perform movie CRUD.
2. Only ADMIN role can moderate or remove any review.
3. Invalid movie payload returns validation errors with field-level messages.

## Moderation and Safety
1. Deleted/hidden review is no longer shown in public listing.
2. All admin moderation actions are auditable (actor + timestamp).
