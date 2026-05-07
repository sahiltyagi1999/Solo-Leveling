const express = require('express');
const router = express.Router();
const { protect } = require('../../middleware/auth.middleware');
const { getProfile, updateProfile, updateMeasurements, getStats, setActivePlan, setActiveDiet } = require('./user.controller');

router.use(protect);
router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.put('/measurements', updateMeasurements);
router.get('/stats', getStats);
router.put('/active-plan', setActivePlan);
router.put('/active-diet', setActiveDiet);

module.exports = router;
