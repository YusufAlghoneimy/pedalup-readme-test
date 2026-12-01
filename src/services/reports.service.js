const crypto = require('crypto');
const pool = require('../config/db');
const HttpError = require('../utils/httpError');

// POST /api/reports  { "bike_id": 10, "description": "Brake is loose", "photo_url": "..." }
async function create(riderId, { bike_id, station_id, session_id, description, photo_url } = {}) {
  if (!bike_id && !station_id) throw new HttpError(400, 'bike_id or station_id is required');
  if (!description || description.trim().length < 5) {
    throw new HttpError(400, 'description must be at least 5 characters');
  }

  if (bike_id) {
    const bike = await pool.query('SELECT 1 FROM bikes WHERE bike_id = $1', [bike_id]);
    if (!bike.rowCount) throw new HttpError(404, 'Bike not found');
  }
  if (session_id) {   // a rider may only attach their own ride
    const ride = await pool.query('SELECT 1 FROM sessions WHERE session_id = $1 AND rider_id = $2', [session_id, riderId]);
    if (!ride.rowCount) throw new HttpError(404, 'Ride not found');
  }

  const reference = 'CMP-' + crypto.randomBytes(4).toString('hex').toUpperCase();
  const { rows } = await pool.query(
    `INSERT INTO complaints (rider_id, bike_id, station_id, session_id, reference_number, description, photo_url)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING complaint_id AS report_id, reference_number, rider_id, bike_id, station_id, session_id,
               description, photo_url, status, time_stamp AS created_at`,
    [riderId, bike_id || null, station_id || null, session_id || null, reference, description.trim(), photo_url || null]);
  return rows[0];
}

// GET /api/reports?status=open  (admin): newest first
async function list({ status } = {}) {
  const { rows } = await pool.query(
    `SELECT c.complaint_id AS report_id, c.reference_number, c.status, c.description, c.photo_url,
            c.bike_id, c.station_id, c.session_id, r.giu_email AS rider_email,
            c.time_stamp AS created_at, c.closed_at
     FROM complaints c JOIN riders r ON r.rider_id = c.rider_id
     WHERE ($1::text IS NULL OR c.status = $1)
     ORDER BY c.time_stamp DESC`, [status || null]);
  return rows;
}

// GET /api/admin/stats  (admin): one summary of the whole fleet
async function fleetStats() {
  const { rows } = await pool.query(
    `SELECT
       (SELECT COUNT(*) FROM bikes)::int                                          AS total_bikes,
       (SELECT COUNT(*) FROM bikes WHERE bike_status = 'available')::int          AS available_bikes,
       (SELECT COUNT(*) FROM bikes WHERE bike_status = 'in_use')::int             AS bikes_in_use,
       (SELECT COUNT(*) FROM bikes WHERE bike_status = 'maintenance')::int        AS bikes_in_maintenance,
       (SELECT COUNT(*) FROM bikes WHERE bike_status = 'out_of_service')::int     AS bikes_out_of_service,
       (SELECT COUNT(*) FROM stations)::int                                       AS total_stations,
       (SELECT COUNT(*) FROM sessions WHERE session_status = 'active')::int       AS active_rides,
       (SELECT COUNT(*) FROM sessions WHERE session_status = 'completed')::int    AS completed_rides,
       (SELECT COALESCE(SUM(distance_km), 0) FROM sessions)::float                AS total_km,
       (SELECT COALESCE(SUM(co2_saved_g), 0) FROM sessions)::float                AS total_co2_saved_g,
       (SELECT COUNT(*) FROM complaints WHERE status = 'open')::int               AS open_reports`);
  return rows[0];
}

module.exports = { create, list, fleetStats };
