const router = require('express').Router();
const ctrl = require('../controllers/bikes.controller');
const { authenticate, authorize } = require('../middleware/auth');
const deviceAuth = require('../middleware/deviceAuth');

router.get('/', authenticate, ctrl.list);                                      // list / filter bikes
router.post('/', authenticate, authorize('admin'), ctrl.create);               // add bike + QR code
router.patch('/:id/status', authenticate, authorize('admin'), ctrl.setStatus); // maintenance / available
router.post('/:id/unlock', authenticate, authorize('rider'), ctrl.unlock);     // scan QR, open lock, start trip
router.get('/:id/lock-status', deviceAuth, ctrl.lockStatus);                   // the lock asks: open or shut?
router.post('/:id/location', deviceAuth, ctrl.reportLocation);                // device writes lat, lng
router.get('/:id/location', authenticate, ctrl.getLocation);                  // app reads lat, lng

module.exports = router;
