// A bike's lock / GPS device has no password: it proves itself with the shared DEVICE_KEY.
function deviceAuth(req, res, next) {
  if (req.headers['x-device-key'] !== process.env.DEVICE_KEY) {
    return res.status(401).json({ error: 'Invalid device key' });
  }
  next();
}

module.exports = deviceAuth;
