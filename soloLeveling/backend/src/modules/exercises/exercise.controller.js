const Exercise = require('./exercise.model');

exports.getExercises = async (req, res, next) => {
  try {
    const { muscleGroup, difficulty, gender, equipment, search } = req.query;
    const filter = {};
    if (muscleGroup) filter.muscleGroup = muscleGroup;
    if (difficulty) filter.difficultyLevel = difficulty;
    if (gender) filter.suitableFor = gender;
    if (equipment) filter.equipment = equipment;
    if (search) filter.name = { $regex: search, $options: 'i' };

    const exercises = await Exercise.find(filter).select('-instructions -tips -commonMistakes').sort('name');
    res.status(200).json({ success: true, count: exercises.length, exercises });
  } catch (err) { next(err); }
};

exports.getExerciseById = async (req, res, next) => {
  try {
    const exercise = await Exercise.findById(req.params.id).populate('alternativeTo', 'name slug imageUrl primaryMuscle muscleGroup metValue');
    if (!exercise) return res.status(404).json({ success: false, message: 'Exercise not found' });
    res.status(200).json({ success: true, exercise });
  } catch (err) { next(err); }
};

exports.getAlternatives = async (req, res, next) => {
  try {
    const exercise = await Exercise.findById(req.params.id);
    if (!exercise) return res.status(404).json({ success: false, message: 'Exercise not found' });

    // Find 3 exercises with same muscleGroup, exclude the current one
    const alternatives = await Exercise.find({
      muscleGroup: exercise.muscleGroup,
      _id: { $ne: exercise._id },
      difficultyLevel: { $in: [exercise.difficultyLevel, 'beginner', 'intermediate'] },
      suitableFor: { $in: exercise.suitableFor },
    })
      .select('name slug imageUrl primaryMuscle muscleGroup equipment difficultyLevel metValue')
      .limit(3);

    res.status(200).json({ success: true, alternatives });
  } catch (err) { next(err); }
};

exports.getMuscleGroups = async (req, res, next) => {
  try {
    const groups = await Exercise.distinct('muscleGroup');
    res.status(200).json({ success: true, muscleGroups: groups });
  } catch (err) { next(err); }
};
