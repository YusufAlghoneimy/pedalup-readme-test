const router = require('express').Router();
const ctrl = require('../controllers/users.controller');
const { authenticate, authorize } = require('../middleware/auth');

router.get('/me', authenticate, ctrl.getMe);                               // own profile (any role)
router.patch('/me', authenticate, authorize('rider'), ctrl.updateMe);      // update name, phone
router.get('/me/stats', authenticate, authorize('rider'), ctrl.getStats);  // km, CO2, kcal totals

module.exports = router;
