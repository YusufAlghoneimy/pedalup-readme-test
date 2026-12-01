const jwt = require('jsonwebtoken');

function authenticate(req, res, next) {                  // who are you?
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) return res.status(401).json({ error: 'Missing token' });
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);   // signature + expiry
    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

const authorize = (...roles) => (req, res, next) =>      // are you allowed?
  roles.includes(req.user.role) ? next()
    : res.status(403).json({ error: 'Forbidden: insufficient role' });

module.exports = { authenticate, authorize };
