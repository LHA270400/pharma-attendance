const express = require('express');
const router = express.Router();
const registrationController = require('./registration.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorizeRoles } = require('../../middleware/role.middleware');
const { auditMiddleware } = require('../../middleware/audit.middleware');

router.use(authenticate);

// Worker + Others
router.get('/my-week', registrationController.getMyWeek);
router.post('/weekly', auditMiddleware('CREATE_REGISTRATION', 'shift_registrations'), registrationController.submitWeekly);
router.put('/weekly', auditMiddleware('UPDATE_REGISTRATION', 'shift_registrations'), registrationController.submitWeekly);

// Public helper
router.get('/deadline', registrationController.getDeadline);

// Supervisor + HR + Admin
router.get('/team', authorizeRoles('SUPERVISOR', 'HR_ADMIN', 'SYS_ADMIN'), registrationController.getTeamRegistrations);

router.patch('/:id/approve', authorizeRoles('SUPERVISOR', 'HR_ADMIN', 'SYS_ADMIN'), auditMiddleware('APPROVE', 'shift_registrations'), registrationController.approve);
router.patch('/:id/reject', authorizeRoles('SUPERVISOR', 'HR_ADMIN', 'SYS_ADMIN'), auditMiddleware('REJECT', 'shift_registrations'), registrationController.reject);
router.post('/bulk-approve', authorizeRoles('SUPERVISOR', 'HR_ADMIN', 'SYS_ADMIN'), auditMiddleware('BULK_APPROVE', 'shift_registrations'), registrationController.bulkApprove);

module.exports = router;
