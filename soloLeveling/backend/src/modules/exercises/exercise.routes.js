const express = require('express');
const router = express.Router();
const { protect } = require('../../middleware/auth.middleware');
const { getExercises, getExerciseById, getAlternatives, getMuscleGroups } = require('./exercise.controller');

router.use(protect);
router.get('/', getExercises);
router.get('/groups', getMuscleGroups);
router.get('/:id', getExerciseById);
router.get('/:id/alternatives', getAlternatives);

module.exports = router;
