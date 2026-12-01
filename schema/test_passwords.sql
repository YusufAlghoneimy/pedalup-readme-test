-- Gives one admin and one rider a real, known password so you can log in from Postman.
-- admin1@bikes.example  -> Admin123!
-- rider01@giu.example   -> Rider123!
UPDATE admins SET password_hash = '$2b$10$uHCo44eHA7s5KNUJi6uZiuXBewZpoKFjYHLRnb6S.0ldR1AlFdy6C' WHERE admin_id = 1;
UPDATE riders SET password_hash = '$2b$10$ubih1rb2R2nBZs.3r2In7.ErPaeoKXa2umXdBR2qOi2.6AQbPaxaS' WHERE rider_id = 1;
