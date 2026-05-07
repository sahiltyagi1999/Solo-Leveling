const GoalPlan = require('./goalplan.model');

exports.getGoalPlans = async (req, res, next) => {
  try {
    const { gender, difficulty, goalType } = req.query;
    const filter = {};
    if (gender) filter.gender = { $in: [gender, 'unisex'] };
    if (difficulty) filter.difficulty = difficulty;
    if (goalType) filter.goalType = goalType;

    const plans = await GoalPlan.find(filter)
      .populate('workoutPlanId', 'name slug durationWeeks daysPerWeek thumbnailUrl xpPerDay totalXPReward')
      .populate('dietPlanId', 'name slug calorieTarget proteinTarget carbTarget fatTarget')
      .sort({ goalType: 1, difficulty: 1 });

    res.status(200).json({ success: true, count: plans.length, goalPlans: plans });
  } catch (err) { next(err); }
};

exports.getGoalPlanById = async (req, res, next) => {
  try {
    const plan = await GoalPlan.findById(req.params.id)
      .populate({
        path: 'workoutPlanId',
        populate: { path: 'weeks.days.exercises.exercise', select: 'name slug imageUrl gifUrl primaryMuscle muscleGroup metValue' },
      })
      .populate('dietPlanId');
    if (!plan) return res.status(404).json({ success: false, message: 'Goal plan not found' });
    res.status(200).json({ success: true, goalPlan: plan });
  } catch (err) { next(err); }
};

exports.getGoalTypes = async (req, res, next) => {
  try {
    const types = await GoalPlan.distinct('goalType');
    res.status(200).json({ success: true, goalTypes: types });
  } catch (err) { next(err); }
};
