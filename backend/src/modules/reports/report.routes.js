const express = require('express');
const router = express.Router();
const reportController = require('./report.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorizeRoles } = require('../../middleware/role.middleware');

router.use(authenticate);
router.use(authorizeRoles('SUPERVISOR', 'HR_ADMIN', 'SYS_ADMIN'));

router.get('/dashboard', reportController.getDashboard);
router.get('/attendance/export', reportController.exportAttendance);
router.get('/attendance', reportController.getAttendanceReport);

module.exports = router;
