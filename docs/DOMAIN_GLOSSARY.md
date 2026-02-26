# Domain Glossary

## Movie
A catalog item representing a film with metadata (title, description, release year/date, genres, poster URL, runtime, language).

## User
A registered platform account with identity, credentials, and role.

## Role
Permission grouping assigned to user. MVP roles: USER, ADMIN.

## Review
A textual opinion submitted by a user for a specific movie, optionally moderated.

## Rating
Numeric score (1-10) submitted by a user for a movie; attached to review record in MVP.

## Average Rating
Computed mean score from active ratings for a movie.

## Review Count
Number of active (not hidden/deleted) reviews for a movie.

## Moderation
Admin action to hide/remove inappropriate or policy-violating reviews.

## Catalog Management
Admin operation set for creating/updating/deleting movie entries and metadata.

## Ownership Rule
Policy that only review owner can edit/delete own review.

## One-Review Rule
A user can maintain only one review per movie (update instead of duplicate).
