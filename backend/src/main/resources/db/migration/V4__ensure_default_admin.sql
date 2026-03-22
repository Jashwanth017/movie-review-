-- Ensure default admin exists for already-migrated databases.
-- Email: admin@moviereview.com
-- Password: Admin@123

INSERT INTO users (name, email, password_hash, enabled)
SELECT
    'MVP Admin',
    'admin@moviereview.com',
    '$2y$10$krXZq3lC/l.knsNMcDAGhebgzySbJMa75JSM6sL.OhNuldzAUV5ju',
    TRUE
WHERE NOT EXISTS (
    SELECT 1
    FROM users
    WHERE email = 'admin@moviereview.com'
);

INSERT INTO user_roles (user_id, role_id)
SELECT u.id, r.id
FROM users u
JOIN roles r ON r.name = 'ADMIN'
WHERE u.email = 'admin@moviereview.com'
  AND NOT EXISTS (
      SELECT 1
      FROM user_roles ur
      WHERE ur.user_id = u.id AND ur.role_id = r.id
  );
