UPDATE app_users
SET email = 'regular@rcd.org', updated_at = CURRENT_TIMESTAMP(6)
WHERE email = 'regular@icfchurch.com' AND role = 'USER';
