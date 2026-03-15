const express = require('express');
const router = express.Router();
const employeeController = require('./employee.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorizeRoles } = require('../../middleware/role.middleware');

// Base path is /employees. Middleware requires HR_ADMIN or SYS_ADMIN
router.use(authenticate, authorizeRoles('HR_ADMIN', 'SYS_ADMIN'));

router.get('/', employeeController.getEmployees);
router.post('/', employeeController.createEmployee);
router.put('/:id', employeeController.updateEmployee);
router.patch('/:id/deactivate', employeeController.deactivateEmployee);

// Placeholder for multer upload
// const upload = multer({ dest: 'uploads/' });
// router.post('/import', upload.single('file'), employeeController.importExcel);
router.post('/import', employeeController.importExcel);
router.get('/import/template', employeeController.downloadTemplate);

module.exports = router;
