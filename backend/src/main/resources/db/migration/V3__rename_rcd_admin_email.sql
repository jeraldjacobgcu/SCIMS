UPDATE app_users
SET email = 'admin@rcd.org', updated_at = CURRENT_TIMESTAMP(6)
WHERE email = 'admin@icfchurch.org' AND role = 'ADMIN';
