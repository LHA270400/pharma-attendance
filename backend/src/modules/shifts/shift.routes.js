const express = require('express');
const router = express.Router();
const shiftController = require('./shift.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorizeRoles } = require('../../middleware/role.middleware');

router.use(authenticate);

router.get('/', shiftController.getShifts); // All authenticated roles can see shifts

// Only HR and Admin can create/edit shifts
router.post('/', authorizeRoles('HR_ADMIN', 'SYS_ADMIN'), shiftController.createShift);
router.put('/:id', authorizeRoles('HR_ADMIN', 'SYS_ADMIN'), shiftController.updateShift);
router.patch('/:id/toggle', authorizeRoles('HR_ADMIN', 'SYS_ADMIN'), shiftController.toggleShift);

module.exports = router;
