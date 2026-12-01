const pool = require('../config/db');
const HttpError = require('../utils/httpError');

// GET /api/users/me: the profile of whoever is logged in (each role has its own table)
async function getProfile(id, role) {
  const queries = {
    rider: `SELECT rider_id AS id, giu_email AS email, full_name, phone, email_verified, referral_code
            FROM riders WHERE rider_id = $1`,
    admin: 'SELECT admin_id AS id, admin_email AS email FROM admins WHERE admin_id = $1',
    company: 'SELECT company_id AS id, company_email AS email FROM companies WHERE company_id = $1',
  };
  const { rows } = await pool.query(queries[role], [id]);
  if (!rows[0]) throw new HttpError(404, 'User not found');
  return { ...rows[0], role };
}

// PATCH /api/users/me  { "full_name": "...", "phone": "..." }  (riders only)
async function updateProfile(riderId, { full_name, phone } = {}) {
  if (full_name === undefined && phone === undefined) {
    throw new HttpError(400, 'Send full_name and/or phone');
  }
  if (full_name !== undefined && (typeof full_name !== 'string' || !full_name.trim() || full_name.length > 100)) {
    throw new HttpError(400, 'full_name must be 1-100 characters');
  }
  if (phone !== undefined && !/^\+?[0-9]{8,15}$/.test(phone)) {
    throw new HttpError(400, 'phone must be 8-15 digits, optionally starting with +');
  }

  // COALESCE keeps the old value for any field that was not sent
  const { rows } = await pool.query(
    `UPDATE riders SET full_name = COALESCE($2, full_name), phone = COALESCE($3, phone)
     WHERE rider_id = $1
     RETURNING rider_id AS id, giu_email AS email, full_name, phone`,
    [riderId, full_name === undefined ? null : full_name.trim(), phone === undefined ? null : phone]);
  return rows[0];
}

// GET /api/users/me/stats: totals over the rider's completed rides
async function getStats(riderId) {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int                                AS total_rides,
            COALESCE(SUM(distance_km), 0)::float         AS total_km,
            COALESCE(SUM(co2_saved_g), 0)::float         AS total_co2_saved_g,
            COALESCE(SUM(calories_burned), 0)::float     AS total_calories_burned
     FROM sessions
     WHERE rider_id = $1 AND session_status = 'completed'`, [riderId]);
  return rows[0];
}

module.exports = { getProfile, updateProfile, getStats };
