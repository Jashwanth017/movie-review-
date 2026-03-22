-- MVP seed data: admin user, genres, and sample movies

-- Default admin user
-- Email: admin@moviereview.com
-- Password: Admin@123
INSERT INTO users (name, email, password_hash, enabled)
SELECT 'MVP Admin', 'admin@moviereview.com', '$2y$10$krXZq3lC/l.knsNMcDAGhebgzySbJMa75JSM6sL.OhNuldzAUV5ju', TRUE
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE email = 'admin@moviereview.com'
);

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
JOIN roles r ON r.name = 'ADMIN'
WHERE u.email = 'admin@moviereview.com'
  AND NOT EXISTS (
      SELECT 1 FROM user_roles ur WHERE ur.user_id = u.id AND ur.role_id = r.id
  );

-- Core genres
INSERT INTO genres (name)
SELECT 'Action' WHERE NOT EXISTS (SELECT 1 FROM genres WHERE LOWER(name) = 'action');
INSERT INTO genres (name)
SELECT 'Drama' WHERE NOT EXISTS (SELECT 1 FROM genres WHERE LOWER(name) = 'drama');
INSERT INTO genres (name)
SELECT 'Sci-Fi' WHERE NOT EXISTS (SELECT 1 FROM genres WHERE LOWER(name) = 'sci-fi');
INSERT INTO genres (name)
SELECT 'Thriller' WHERE NOT EXISTS (SELECT 1 FROM genres WHERE LOWER(name) = 'thriller');

-- Sample movies
INSERT INTO movies (title, description, release_year, language, runtime_minutes, poster_url, created_by)
SELECT
    'Inception',
    'A skilled thief is offered a chance to erase his criminal past by planting an idea into a target''s subconscious.',
    2010,
    'English',
    148,
    NULL,
    (SELECT id FROM users WHERE email = 'admin@moviereview.com' LIMIT 1)
WHERE NOT EXISTS (
    SELECT 1 FROM movies WHERE title = 'Inception' AND release_year = 2010
);

INSERT INTO movies (title, description, release_year, language, runtime_minutes, poster_url, created_by)
SELECT
    'Interstellar',
    'A team of explorers travel through a wormhole in space in an attempt to ensure humanity''s survival.',
    2014,
    'English',
    169,
    NULL,
    (SELECT id FROM users WHERE email = 'admin@moviereview.com' LIMIT 1)
WHERE NOT EXISTS (
    SELECT 1 FROM movies WHERE title = 'Interstellar' AND release_year = 2014
);

INSERT INTO movies (title, description, release_year, language, runtime_minutes, poster_url, created_by)
SELECT
    'The Dark Knight',
    'Batman battles the Joker, a criminal mastermind who pushes Gotham into chaos.',
    2008,
    'English',
    152,
    NULL,
    (SELECT id FROM users WHERE email = 'admin@moviereview.com' LIMIT 1)
WHERE NOT EXISTS (
    SELECT 1 FROM movies WHERE title = 'The Dark Knight' AND release_year = 2008
);

-- Movie-genre links
INSERT INTO movie_genres (movie_id, genre_id)
SELECT m.id, g.id
FROM movies m
JOIN genres g ON g.name = 'Sci-Fi'
WHERE m.title = 'Inception' AND m.release_year = 2010
  AND NOT EXISTS (
      SELECT 1 FROM movie_genres mg WHERE mg.movie_id = m.id AND mg.genre_id = g.id
  );

INSERT INTO movie_genres (movie_id, genre_id)
SELECT m.id, g.id
FROM movies m
JOIN genres g ON g.name = 'Thriller'
WHERE m.title = 'Inception' AND m.release_year = 2010
  AND NOT EXISTS (
      SELECT 1 FROM movie_genres mg WHERE mg.movie_id = m.id AND mg.genre_id = g.id
  );

INSERT INTO movie_genres (movie_id, genre_id)
SELECT m.id, g.id
FROM movies m
JOIN genres g ON g.name = 'Sci-Fi'
WHERE m.title = 'Interstellar' AND m.release_year = 2014
  AND NOT EXISTS (
      SELECT 1 FROM movie_genres mg WHERE mg.movie_id = m.id AND mg.genre_id = g.id
  );

INSERT INTO movie_genres (movie_id, genre_id)
SELECT m.id, g.id
FROM movies m
JOIN genres g ON g.name = 'Drama'
WHERE m.title = 'Interstellar' AND m.release_year = 2014
  AND NOT EXISTS (
      SELECT 1 FROM movie_genres mg WHERE mg.movie_id = m.id AND mg.genre_id = g.id
  );

INSERT INTO movie_genres (movie_id, genre_id)
SELECT m.id, g.id
FROM movies m
JOIN genres g ON g.name = 'Action'
WHERE m.title = 'The Dark Knight' AND m.release_year = 2008
  AND NOT EXISTS (
      SELECT 1 FROM movie_genres mg WHERE mg.movie_id = m.id AND mg.genre_id = g.id
  );

INSERT INTO movie_genres (movie_id, genre_id)
SELECT m.id, g.id
FROM movies m
JOIN genres g ON g.name = 'Drama'
WHERE m.title = 'The Dark Knight' AND m.release_year = 2008
  AND NOT EXISTS (
      SELECT 1 FROM movie_genres mg WHERE mg.movie_id = m.id AND mg.genre_id = g.id
  );
