const pool = require('../config/db');
const HttpError = require('../utils/httpError');

// GET /api/stations: every station with how many bikes are free there right now
async function listWithOccupancy() {
  const { rows } = await pool.query(
    `SELECT s.station_id, s.station_name, s.station_type,
            s.latitude::float, s.longitude::float,
            s.total_docks, s.docks_available,
            COUNT(b.bike_id) FILTER (WHERE b.bike_status = 'available')::int AS available_bikes
     FROM stations s
     LEFT JOIN docks d ON d.station_id = s.station_id
     LEFT JOIN bikes b ON b.dock_id = d.dock_id
     GROUP BY s.station_id
     ORDER BY s.station_id`);
  return rows;
}

// POST /api/stations: add a station and create its empty docks in one transaction
async function create({ station_name, station_type, latitude, longitude, total_docks } = {}) {
  if (!station_name || !station_type || latitude == null || longitude == null || total_docks == null) {
    throw new HttpError(400, 'station_name, station_type, latitude, longitude and total_docks are required');
  }
  if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
    throw new HttpError(400, 'Coordinates out of range');
  }
  if (!Number.isInteger(total_docks) || total_docks < 1 || total_docks > 100) {
    throw new HttpError(400, 'total_docks must be a whole number between 1 and 100');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO stations (station_name, station_type, latitude, longitude, total_docks, docks_available)
       VALUES ($1, $2, $3, $4, $5, $5)
       RETURNING station_id, station_name, station_type, latitude::float, longitude::float, total_docks, docks_available`,
      [station_name, station_type, latitude, longitude, total_docks]);
    const station = rows[0];
    // one empty dock per slot
    await client.query(
      `INSERT INTO docks (station_id, dock_status)
       SELECT $1, 'available' FROM generate_series(1, $2)`,
      [station.station_id, total_docks]);
    await client.query('COMMIT');
    return station;
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') throw new HttpError(409, 'A station with this name already exists');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { listWithOccupancy, create };
