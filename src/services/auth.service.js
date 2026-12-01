const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const pool = require('../config/db');
const HttpError = require('../utils/httpError');

const GIU_EMAIL = /^[^@\s]+@([a-z0-9-]+\.)*giu-uni\.de$/i;   // only GIU students may register
const MAX_FAILED_LOGINS = 5;                                  // then the account is locked
const LOCK_MINUTES = 15;

// POST /api/auth/register: create a rider account with a bcrypt-hashed password
async function register({ email, password, full_name, phone } = {}) {
  if (!email || !password) throw new HttpError(400, 'email and password are required');
  if (!GIU_EMAIL.test(email)) throw new HttpError(400, 'A GIU e-mail (@giu-uni.de) is required');
  if (password.length < 8) throw new HttpError(400, 'Password must be at least 8 characters');

  const taken = await pool.query('SELECT 1 FROM riders WHERE lower(giu_email) = lower($1)', [email]);
  if (taken.rowCount) throw new HttpError(409, 'E-mail is already registered');

  const passwordHash = await bcrypt.hash(password, 10);
  const referralCode = 'REF-' + crypto.randomBytes(4).toString('hex').toUpperCase();

  const { rows } = await pool.query(
    `INSERT INTO riders (giu_email, password_hash, referral_code, full_name, phone)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING rider_id, giu_email, full_name, phone, referral_code`,
    [email, passwordHash, referralCode, full_name || null, phone || null]);
  return rows[0];
}

// POST /api/auth/login: check the password and return a JWT holding the id and role
async function login({ email, password } = {}) {
  if (!email || !password) throw new HttpError(400, 'email and password are required');

  // the three roles live in three tables: look the e-mail up in each
  const account = await findAccount(email);
  if (!account) throw new HttpError(401, 'Invalid email or password');

  if (account.role === 'rider' && account.locked_until && new Date(account.locked_until) > new Date()) {
    throw new HttpError(403, 'Account is locked, try again later');
  }

  const ok = await bcrypt.compare(password, account.password_hash);
  if (!ok) {
    if (account.role === 'rider') await recordFailedLogin(account.id);
    throw new HttpError(401, 'Invalid email or password');
  }
  if (account.role === 'rider') {
    await pool.query('UPDATE riders SET failed_login_attempts = 0, locked_until = NULL WHERE rider_id = $1', [account.id]);
  }

  const token = jwt.sign({ sub: account.id, role: account.role }, process.env.JWT_SECRET, { expiresIn: '1d' });
  return { token, role: account.role, id: account.id, email: account.email };
}

async function findAccount(email) {
  const queries = [
    ['rider',   'SELECT rider_id AS id, giu_email AS email, password_hash, locked_until FROM riders WHERE lower(giu_email) = lower($1)'],
    ['admin',   'SELECT admin_id AS id, admin_email AS email, password_hash FROM admins WHERE lower(admin_email) = lower($1)'],
    ['company', 'SELECT company_id AS id, company_email AS email, password_hash FROM companies WHERE lower(company_email) = lower($1)'],
  ];
  for (const [role, sql] of queries) {
    const { rows } = await pool.query(sql, [email]);
    if (rows[0]) return { ...rows[0], role };
  }
  return null;
}

// count a wrong password; lock the rider after MAX_FAILED_LOGINS in a row
async function recordFailedLogin(riderId) {
  await pool.query(
    `UPDATE riders
     SET failed_login_attempts = failed_login_attempts + 1,
         locked_until = CASE WHEN failed_login_attempts + 1 >= $2
                             THEN NOW() + make_interval(mins => $3) ELSE locked_until END
     WHERE rider_id = $1`,
    [riderId, MAX_FAILED_LOGINS, LOCK_MINUTES]);
}

module.exports = { register, login };
