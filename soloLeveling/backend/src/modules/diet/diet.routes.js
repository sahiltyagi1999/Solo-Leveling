const express = require('express');
const router = express.Router();
const { protect } = require('../../middleware/auth.middleware');
const { getDietPlans, getDietPlanById, getDietMacros } = require('./diet.controller');

router.use(protect);
router.get('/', getDietPlans);
router.get('/:id', getDietPlanById);
router.get('/:id/macros', getDietMacros);

module.exports = router;
