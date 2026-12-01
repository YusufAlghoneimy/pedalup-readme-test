const router = require('express').Router();
const ctrl = require('../controllers/reports.controller');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/reports', authenticate, authorize('rider'), ctrl.create);       // report a damaged bike
router.get('/reports', authenticate, authorize('admin'), ctrl.list);          // all reports
router.get('/admin/stats', authenticate, authorize('admin'), ctrl.fleetStats); // fleet statistics

module.exports = router;
