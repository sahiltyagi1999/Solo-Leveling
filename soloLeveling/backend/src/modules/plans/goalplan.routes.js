const express = require('express');
const router = express.Router();
const { protect } = require('../../middleware/auth.middleware');
const { getGoalPlans, getGoalPlanById, getGoalTypes } = require('./goalplan.controller');

router.use(protect);
router.get('/', getGoalPlans);
router.get('/types', getGoalTypes);
router.get('/:id', getGoalPlanById);

module.exports = router;
