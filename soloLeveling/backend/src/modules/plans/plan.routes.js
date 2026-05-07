const express = require('express');
const router = express.Router();
const { protect } = require('../../middleware/auth.middleware');
const { getPlans, getPlanById, getPlanWeek, getPlanDay } = require('./plan.controller');

router.use(protect);
router.get('/', getPlans);
router.get('/:id', getPlanById);
router.get('/:id/week/:weekNum', getPlanWeek);
router.get('/:id/day/:weekNum/:dayNum', getPlanDay);

module.exports = router;
