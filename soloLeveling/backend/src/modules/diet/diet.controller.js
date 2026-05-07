const DietPlan = require('./diet.model');

exports.getDietPlans = async (req, res, next) => {
  try {
    const { planId, gender, goal } = req.query;
    const filter = {};
    if (planId) filter.associatedPlan = planId;
    if (gender) filter.gender = { $in: [gender, 'unisex'] };
    if (goal) filter.goal = goal;

    const plans = await DietPlan.find(filter).select('-meals');
    res.status(200).json({ success: true, count: plans.length, plans });
  } catch (err) { next(err); }
};

exports.getDietPlanById = async (req, res, next) => {
  try {
    const plan = await DietPlan.findById(req.params.id).populate('associatedPlan', 'name slug');
    if (!plan) return res.status(404).json({ success: false, message: 'Diet plan not found' });
    res.status(200).json({ success: true, plan });
  } catch (err) { next(err); }
};

exports.getDietMacros = async (req, res, next) => {
  try {
    const plan = await DietPlan.findById(req.params.id).select('name calorieTarget proteinTarget carbTarget fatTarget dailyMicroGoals hydrationLiters');
    if (!plan) return res.status(404).json({ success: false, message: 'Diet plan not found' });
    res.status(200).json({ success: true, macros: plan });
  } catch (err) { next(err); }
};
