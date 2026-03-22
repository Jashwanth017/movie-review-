ALTER TABLE movies
  ADD COLUMN trailer_url TEXT NULL;

UPDATE movies
SET trailer_url = 'https://www.youtube.com/watch?v=YoHD9XEInc0'
WHERE title = 'Inception' AND release_year = 2010 AND trailer_url IS NULL;

UPDATE movies
SET trailer_url = 'https://www.youtube.com/watch?v=zSWdZVtXT7E'
WHERE title = 'Interstellar' AND release_year = 2014 AND trailer_url IS NULL;

UPDATE movies
SET trailer_url = 'https://www.youtube.com/watch?v=EXeTwQWrcwY'
WHERE title = 'The Dark Knight' AND release_year = 2008 AND trailer_url IS NULL;
