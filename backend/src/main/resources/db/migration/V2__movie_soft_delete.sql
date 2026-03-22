ALTER TABLE movies
  ADD COLUMN deleted BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN deleted_at TIMESTAMP NULL;

CREATE INDEX idx_movies_deleted ON movies (deleted);
