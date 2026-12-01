const router = require('express').Router();

// quick check that the server is up: GET /api/health
router.get('/health', (req, res) => res.json({ status: 'ok' }));

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./users.routes'));
router.use('/stations', require('./stations.routes'));
router.use('/bikes', require('./bikes.routes'));
router.use('/rentals', require('./rentals.routes'));
router.use('/', require('./reports.routes'));      // /reports and /admin/stats

module.exports = router;
