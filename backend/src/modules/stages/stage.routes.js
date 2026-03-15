const express = require('express');
const router = express.Router();
const stageController = require('./stage.controller');
const { authenticate } = require('../../middleware/auth.middleware');
const { authorizeRoles } = require('../../middleware/role.middleware');

router.use(authenticate);

router.get('/', stageController.getStages);
router.get('/capacity', stageController.getCapacity);

router.post('/', authorizeRoles('HR_ADMIN', 'SYS_ADMIN'), stageController.createStage);
router.put('/:id', authorizeRoles('HR_ADMIN', 'SYS_ADMIN'), stageController.updateStage);
router.patch('/:id/toggle', authorizeRoles('HR_ADMIN', 'SYS_ADMIN'), stageController.toggleStage);

module.exports = router;
