const WorkoutPlan = require('./plan.model');

exports.getPlans = async (req, res, next) => {
  try {
    const { gender, difficulty, goal } = req.query;
    const filter = { isActive: true };
    if (gender) filter.gender = { $in: [gender, 'unisex'] };
    if (difficulty) filter.difficulty = difficulty;
    if (goal) filter.goal = goal;

    const plans = await WorkoutPlan.find(filter).select('-weeks');
    res.status(200).json({ success: true, count: plans.length, plans });
  } catch (err) { next(err); }
};

exports.getPlanById = async (req, res, next) => {
  try {
    const plan = await WorkoutPlan.findById(req.params.id).populate('weeks.days.exercises.exercise');
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });
    res.status(200).json({ success: true, plan });
  } catch (err) { next(err); }
};

exports.getPlanWeek = async (req, res, next) => {
  try {
    const { weekNum } = req.params;
    const plan = await WorkoutPlan.findById(req.params.id).populate('weeks.days.exercises.exercise');
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });
    const week = plan.weeks.find(w => w.weekNumber === parseInt(weekNum));
    if (!week) return res.status(404).json({ success: false, message: 'Week not found' });
    res.status(200).json({ success: true, week });
  } catch (err) { next(err); }
};

exports.getPlanDay = async (req, res, next) => {
  try {
    const { weekNum, dayNum } = req.params;
    const plan = await WorkoutPlan.findById(req.params.id).populate({
      path: 'weeks.days.exercises.exercise',
      select: 'name slug imageUrl primaryMuscle muscleGroup equipment difficultyLevel instructions tips metValue suitableFor',
    });
    if (!plan) return res.status(404).json({ success: false, message: 'Plan not found' });
    const week = plan.weeks.find(w => w.weekNumber === parseInt(weekNum));
    if (!week) return res.status(404).json({ success: false, message: 'Week not found' });
    const day = week.days.find(d => d.dayNumber === parseInt(dayNum));
    if (!day) return res.status(404).json({ success: false, message: 'Day not found' });
    res.status(200).json({ success: true, day, planId: plan._id, planName: plan.name, xpPerDay: plan.xpPerDay });
  } catch (err) { next(err); }
};
