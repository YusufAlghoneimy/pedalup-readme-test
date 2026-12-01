const crypto = require('crypto');
const QRCode = require('qrcode');
const pool = require('../config/db');
const HttpError = require('../utils/httpError');

const BIKE_COLUMNS = `b.bike_id, b.qr_code, b.bike_status, b.lock_state, b.dock_id, d.station_id,
                      b.latitude::float, b.longitude::float, b.last_location_at, b.next_maintenance_date`;

// GET /api/bikes?status=available&station_id=1
async function list({ status, station_id } = {}) {
  const { rows } = await pool.query(
    `SELECT ${BIKE_COLUMNS}
     FROM bikes b LEFT JOIN docks d ON d.dock_id = b.dock_id
     WHERE ($1::text IS NULL OR b.bike_status = $1)
       AND ($2::int  IS NULL OR d.station_id = $2)
     ORDER BY b.bike_id`,
    [status || null, station_id ? Number(station_id) : null]);
  return rows;
}

// POST /api/bikes: add a bike, park it in a free dock of the station, and make its QR code
async function create({ station_id, next_maintenance_date } = {}) {
  if (!station_id) throw new HttpError(400, 'station_id is required');

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const station = (await client.query(
      'SELECT * FROM stations WHERE station_id = $1 FOR UPDATE', [station_id])).rows[0];
    if (!station) throw new HttpError(404, 'Station not found');

    // a free dock = working and no bike in it
    const dock = (await client.query(
      `SELECT d.dock_id FROM docks d
       WHERE d.station_id = $1 AND d.dock_status = 'available'
         AND NOT EXISTS (SELECT 1 FROM bikes b WHERE b.dock_id = d.dock_id)
       ORDER BY d.dock_id LIMIT 1`, [station_id])).rows[0];
    if (!dock) throw new HttpError(409, 'Station is full');

    const qrPayload = 'PEDALUP-' + crypto.randomBytes(6).toString('hex').toUpperCase();
    const { rows } = await client.query(
      `INSERT INTO bikes (dock_id, qr_code, bike_status, lock_state, latitude, longitude,
                          last_location_at, next_maintenance_date)
       VALUES ($1, $2, 'available', 'LOCKED', $3, $4, NOW(), $5)
       RETURNING bike_id`,
      [dock.dock_id, qrPayload, station.latitude, station.longitude, next_maintenance_date || null]);
    await client.query(`UPDATE docks SET dock_status = 'occupied' WHERE dock_id = $1`, [dock.dock_id]);
    await client.query('UPDATE stations SET docks_available = docks_available - 1 WHERE station_id = $1', [station_id]);
    await client.query('COMMIT');

    const bike = await getById(rows[0].bike_id);
    bike.qr_data_url = await QRCode.toDataURL(qrPayload);   // image of the QR code to print on the bike
    return bike;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// PATCH /api/bikes/:id/status  { "status": "maintenance" }
async function setStatus(bikeId, status) {
  const allowed = ['available', 'maintenance', 'out_of_service'];   // 'in_use' is set only by unlock
  if (!allowed.includes(status)) throw new HttpError(400, `status must be one of: ${allowed.join(', ')}`);

  const bike = await getById(bikeId);
  if (bike.bike_status === 'in_use') throw new HttpError(409, 'Bike is out on a ride');

  await pool.query('UPDATE bikes SET bike_status = $2 WHERE bike_id = $1', [bikeId, status]);
  return getById(bikeId);
}

async function getById(bikeId) {
  const { rows } = await pool.query(
    `SELECT ${BIKE_COLUMNS} FROM bikes b LEFT JOIN docks d ON d.dock_id = b.dock_id WHERE b.bike_id = $1`,
    [bikeId]);
  if (!rows[0]) throw new HttpError(404, 'Bike not found');
  return rows[0];
}

// POST /api/bikes/:id/unlock  { "qr_payload": "..." }
// Every step runs in ONE transaction: either all of it happens or none of it.
async function unlockAndStartTrip(bikeId, riderId, qrPayload) {
  if (!qrPayload) throw new HttpError(400, 'qr_payload is required');

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // FOR UPDATE locks the bike row so two riders cannot unlock it at the same moment
    const bike = (await client.query(
      `SELECT b.*, d.station_id FROM bikes b LEFT JOIN docks d ON d.dock_id = b.dock_id
       WHERE b.bike_id = $1 FOR UPDATE OF b`, [bikeId])).rows[0];
    if (!bike) throw new HttpError(404, 'Bike not found');
    if (bike.qr_code !== qrPayload) throw new HttpError(400, 'Invalid QR code');
    if (bike.bike_status !== 'available') throw new HttpError(409, `Bike is ${bike.bike_status}`);
    if (!bike.station_id) throw new HttpError(409, 'Bike is not parked at a station');

    const blocked = await client.query(
      `SELECT 1 FROM blocks WHERE rider_id = $1 AND starts_at <= NOW()
         AND (ends_at IS NULL OR ends_at > NOW())`, [riderId]);
    if (blocked.rowCount) throw new HttpError(403, 'Your account is blocked');

    const active = await client.query(
      `SELECT 1 FROM sessions WHERE rider_id = $1 AND session_status = 'active'`, [riderId]);
    if (active.rowCount) throw new HttpError(409, 'You already have an active rental');

    // the price that applies now = the newest rule that has already started
    const rule = (await client.query(
      `SELECT pricing_rule_id FROM pricing_rules WHERE effective_start_date <= NOW()
       ORDER BY effective_start_date DESC LIMIT 1`)).rows[0];
    if (!rule) throw new HttpError(409, 'No pricing rule is active');

    // a running subscription, if the rider has one
    const sub = (await client.query(
      `SELECT subscription_id FROM subscriptions
       WHERE rider_id = $1 AND CURRENT_DATE BETWEEN start_date AND expiry_date
       ORDER BY expiry_date DESC LIMIT 1`, [riderId])).rows[0];

    // take the bike out of its dock and open the lock
    await client.query(
      `UPDATE bikes SET bike_status = 'in_use', lock_state = 'UNLOCKED', dock_id = NULL
       WHERE bike_id = $1`, [bikeId]);
    await client.query(`UPDATE docks SET dock_status = 'available' WHERE dock_id = $1`, [bike.dock_id]);
    await client.query(
      'UPDATE stations SET docks_available = docks_available + 1 WHERE station_id = $1', [bike.station_id]);

    const session = (await client.query(
      `INSERT INTO sessions (rider_id, bike_id, start_station_id, pricing_rule_id, subscription_id)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [riderId, bikeId, bike.station_id, rule.pricing_rule_id, sub ? sub.subscription_id : null])).rows[0];

    await client.query('COMMIT');
    return { rental: session, lock: { command: 'UNLOCK' } };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

// GET /api/bikes/:id/lock-status  (called by the lock device with x-device-key)
async function getLockStatus(bikeId) {
  const { rows } = await pool.query('SELECT bike_id, lock_state FROM bikes WHERE bike_id = $1', [bikeId]);
  if (!rows[0]) throw new HttpError(404, 'Bike not found');
  return { ...rows[0], command: rows[0].lock_state === 'UNLOCKED' ? 'unlock' : 'lock' };
}

// POST /api/bikes/:id/location  { "lat": 30.02, "lng": 31.74 }  (sent by the bike's GPS device)
async function updateLocation(bikeId, { lat, lng } = {}) {
  if (typeof lat !== 'number' || typeof lng !== 'number') throw new HttpError(400, 'lat and lng must be numbers');
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) throw new HttpError(400, 'Out of range');
  const { rows } = await pool.query(
    `UPDATE bikes SET latitude = $2, longitude = $3, last_location_at = NOW() WHERE bike_id = $1
     RETURNING bike_id, latitude::float AS lat, longitude::float AS lng, last_location_at`,
    [bikeId, lat, lng]);
  if (!rows[0]) throw new HttpError(404, 'Bike not found');
  return rows[0];
}

// GET /api/bikes/:id/location  (read by the app)
async function getLocation(bikeId) {
  const { rows } = await pool.query(
    `SELECT bike_id, latitude::float AS lat, longitude::float AS lng, last_location_at
     FROM bikes WHERE bike_id = $1`, [bikeId]);
  if (!rows[0]) throw new HttpError(404, 'Bike not found');
  return rows[0];
}

module.exports = { list, create, setStatus, getById, unlockAndStartTrip, getLockStatus, updateLocation, getLocation };
