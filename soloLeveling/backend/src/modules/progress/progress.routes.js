const express = require('express');
const router = express.Router();
const { protect } = require('../../middleware/auth.middleware');
const { createOrGetLog, updateExerciseLog, getLogs, getTodayLog, getProgressStats, completeDay } = require('./progress.controller');

router.use(protect);
router.post('/log', createOrGetLog);
router.patch('/log/:logId/exercise/:exerciseLogId', updateExerciseLog);
router.get('/logs', getLogs);
router.get('/logs/today', getTodayLog);
router.get('/stats', getProgressStats);
router.post('/complete-day/:logId', completeDay);

module.exports = router;
