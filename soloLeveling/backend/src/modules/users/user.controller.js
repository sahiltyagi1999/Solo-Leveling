const User = require('./user.model');
const { getLevelTitle } = require('../../config/constants');

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('activePlanId', 'name slug difficulty durationWeeks daysPerWeek thumbnailUrl goal')
      .populate('activeDietPlanId', 'name slug goal calorieTarget proteinTarget carbTarget fatTarget');
    res.status(200).json({ success: true, user });
  } catch (err) { next(err); }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, dateOfBirth, avatar } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { name, dateOfBirth, avatar }, { new: true, runValidators: true });
    res.status(200).json({ success: true, user });
  } catch (err) { next(err); }
};

exports.updateMeasurements = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { measurements: req.body },
      { new: true, runValidators: true }
    );
    res.status(200).json({ success: true, measurements: user.measurements });
  } catch (err) { next(err); }
};

exports.getStats = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const levelTitle = getLevelTitle(user.level);
    res.status(200).json({
      success: true,
      stats: {
        xp: user.xp,
        level: user.level,
        levelTitle,
        currentStreak: user.currentStreak,
        longestStreak: user.longestStreak,
        totalWorkoutsCompleted: user.totalWorkoutsCompleted,
        totalCaloriesBurned: user.totalCaloriesBurned,
      },
    });
  } catch (err) { next(err); }
};

exports.setActivePlan = async (req, res, next) => {
  try {
    const { planId } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { activePlanId: planId }, { new: true });
    res.status(200).json({ success: true, activePlanId: user.activePlanId });
  } catch (err) { next(err); }
};

exports.setActiveDiet = async (req, res, next) => {
  try {
    const { dietPlanId } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { activeDietPlanId: dietPlanId }, { new: true });
    res.status(200).json({ success: true, activeDietPlanId: user.activeDietPlanId });
  } catch (err) { next(err); }
};
