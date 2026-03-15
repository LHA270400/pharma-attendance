const express = require('express');
const router = express.Router();
const attendanceController = require('./attendance.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorizeRoles } = require('../../middleware/role.middleware');
const { auditMiddleware } = require('../../middleware/audit.middleware');

router.use(authenticate);
router.use(authorizeRoles('SUPERVISOR', 'HR_ADMIN', 'SYS_ADMIN'));

router.get('/today', attendanceController.getToday);

router.post('/:registration_id/checkin', auditMiddleware('CHECKIN', 'attendance_logs'), attendanceController.checkin);
router.post('/:registration_id/checkout', auditMiddleware('CHECKOUT', 'attendance_logs'), attendanceController.checkout);
router.patch('/:registration_id/mark-absent', auditMiddleware('ABSENT', 'attendance_logs'), attendanceController.markAbsent);
router.post('/:registration_id/undo-checkin', auditMiddleware('UNDO_CHECKIN', 'attendance_logs'), attendanceController.undoCheckin);
router.post('/bulk-checkin', auditMiddleware('BULK_CHECKIN', 'attendance_logs'), attendanceController.bulkCheckin);

module.exports = router;
