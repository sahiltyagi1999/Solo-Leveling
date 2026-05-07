const Goal = require('./goal.model');
const User = require('../users/user.model');
const { getLevelFromXP, getLevelTitle } = require('../../config/constants');

exports.getGoals = async (req, res, next) => {
  try {
    const goals = await Goal.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, goals });
  } catch (err) { next(err); }
};

exports.createGoal = async (req, res, next) => {
  try {
    const { title, type, targetValue, unit, deadline, xpReward, notes } = req.body;
    const goal = await Goal.create({ user: req.user._id, title, type, targetValue, unit, deadline, xpReward, notes });
    res.status(201).json({ success: true, goal });
  } catch (err) { next(err); }
};

exports.updateGoal = async (req, res, next) => {
  try {
    const { currentValue, notes, isCompleted } = req.body;
    const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
    if (!goal) return res.status(404).json({ success: false, message: 'Goal not found' });

    goal.currentValue = currentValue ?? goal.currentValue;
    goal.notes = notes ?? goal.notes;

    let leveledUp = false;
    let newLevel = null;

    if (isCompleted && !goal.isCompleted) {
      goal.isCompleted = true;
      goal.completedAt = new Date();
      // Award XP
      const user = await User.findById(req.user._id);
      const prevLevel = user.level;
      user.xp += goal.xpReward;
      user.level = getLevelFromXP(user.xp);
      await user.save();
      leveledUp = user.level > prevLevel;
      newLevel = user.level;
    }

    await goal.save();
    res.status(200).json({ success: true, goal, leveledUp, newLevel, levelTitle: newLevel ? getLevelTitle(newLevel) : undefined });
  } catch (err) { next(err); }
};

exports.deleteGoal = async (req, res, next) => {
  try {
    await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    res.status(200).json({ success: true, message: 'Goal deleted' });
  } catch (err) { next(err); }
};
