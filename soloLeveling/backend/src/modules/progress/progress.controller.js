const DailyLog = require('./progress.model');
const User = require('../users/user.model');
const Exercise = require('../exercises/exercise.model');
const WorkoutPlan = require('../plans/plan.model');
const { getLevelFromXP, getLevelTitle, XP_REWARDS, DEFAULT_WEIGHT } = require('../../config/constants');

// Calculate calories burned using MET formula
const calcCalories = (metValue, weightKg, durationMinutes) => {
  return Math.round(metValue * weightKg * (durationMinutes / 60));
};

exports.createOrGetLog = async (req, res, next) => {
  try {
    const { planId, weekNumber, dayNumber } = req.body;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let log = await DailyLog.findOne({ user: req.user._id, plan: planId, weekNumber, dayNumber });

    if (!log) {
      // Build exercise logs from plan day
      const plan = await WorkoutPlan.findById(planId).populate('weeks.days.exercises.exercise');
      const week = plan.weeks.find(w => w.weekNumber === weekNumber);
      const day = week.days.find(d => d.dayNumber === dayNumber);

      const exerciseLogs = day.isRestDay ? [] : day.exercises.map(pe => ({
        exercise: pe.exercise._id,
        setsCompleted: 0,
        repsCompleted: [],
        weightUsed: [],
        caloriesBurned: 0,
        isCompleted: false,
      }));

      log = await DailyLog.create({
        user: req.user._id,
        plan: planId,
        date: today,
        weekNumber,
        dayNumber,
        isRestDay: day.isRestDay,
        exerciseLogs,
      });
    }

    await log.populate('exerciseLogs.exercise', 'name slug imageUrl primaryMuscle muscleGroup metValue');
    res.status(200).json({ success: true, log });
  } catch (err) { next(err); }
};

exports.updateExerciseLog = async (req, res, next) => {
  try {
    const { logId, exerciseLogId } = req.params;
    const { isCompleted, setsCompleted, repsCompleted, weightUsed, durationMinutes, usedAlternative, alternativeExerciseId } = req.body;

    const log = await DailyLog.findOne({ _id: logId, user: req.user._id });
    if (!log) return res.status(404).json({ success: false, message: 'Log not found' });

    const exerciseLog = log.exerciseLogs.id(exerciseLogId);
    if (!exerciseLog) return res.status(404).json({ success: false, message: 'Exercise log not found' });

    // Calculate calories
    const exerciseId = alternativeExerciseId || exerciseLog.exercise;
    const exercise = await Exercise.findById(exerciseId);
    const userWeight = req.user.measurements?.weight || DEFAULT_WEIGHT[req.user.gender];
    const duration = durationMinutes || (setsCompleted ? setsCompleted * 2 : 3);
    const calories = calcCalories(exercise.metValue, userWeight, duration);

    exerciseLog.isCompleted = isCompleted ?? exerciseLog.isCompleted;
    exerciseLog.setsCompleted = setsCompleted ?? exerciseLog.setsCompleted;
    exerciseLog.repsCompleted = repsCompleted ?? exerciseLog.repsCompleted;
    exerciseLog.weightUsed = weightUsed ?? exerciseLog.weightUsed;
    exerciseLog.durationMinutes = durationMinutes ?? exerciseLog.durationMinutes;
    exerciseLog.caloriesBurned = calories;
    if (usedAlternative && alternativeExerciseId) {
      exerciseLog.usedAlternative = true;
      exerciseLog.alternativeExercise = alternativeExerciseId;
    }
    if (isCompleted) exerciseLog.completedAt = new Date();

    // Recompute totals
    const completedLogs = log.exerciseLogs.filter(el => el.isCompleted);
    log.totalCaloriesBurned = log.exerciseLogs.reduce((sum, el) => sum + (el.caloriesBurned || 0), 0);
    log.completionPct = Math.round((completedLogs.length / log.exerciseLogs.length) * 100);
    log.isFullyCompleted = log.completionPct === 100;

    await log.save();
    res.status(200).json({ success: true, exerciseLog, totalCaloriesBurned: log.totalCaloriesBurned, completionPct: log.completionPct });
  } catch (err) { next(err); }
};

exports.getLogs = async (req, res, next) => {
  try {
    const { planId, startDate, endDate } = req.query;
    const filter = { user: req.user._id };
    if (planId) filter.plan = planId;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }
    const logs = await DailyLog.find(filter)
      .select('date weekNumber dayNumber isFullyCompleted completionPct totalCaloriesBurned totalXPEarned')
      .sort({ date: -1 });
    res.status(200).json({ success: true, logs });
  } catch (err) { next(err); }
};

exports.getTodayLog = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const log = await DailyLog.findOne({ user: req.user._id, date: { $gte: today, $lt: tomorrow } })
      .populate('exerciseLogs.exercise', 'name slug imageUrl primaryMuscle muscleGroup metValue instructions tips');
    res.status(200).json({ success: true, log });
  } catch (err) { next(err); }
};

exports.getProgressStats = async (req, res, next) => {
  try {
    const logs = await DailyLog.find({ user: req.user._id });
    const totalCalories = logs.reduce((sum, l) => sum + (l.totalCaloriesBurned || 0), 0);
    const completedDays = logs.filter(l => l.isFullyCompleted).length;
    const avgCompletion = logs.length ? Math.round(logs.reduce((sum, l) => sum + (l.completionPct || 0), 0) / logs.length) : 0;
    const user = await User.findById(req.user._id);
    res.status(200).json({
      success: true,
      stats: { totalCalories, completedDays, avgCompletion, currentStreak: user.currentStreak, longestStreak: user.longestStreak, totalWorkoutsCompleted: user.totalWorkoutsCompleted },
    });
  } catch (err) { next(err); }
};

exports.completeDay = async (req, res, next) => {
  try {
    const log = await DailyLog.findOne({ _id: req.params.logId, user: req.user._id });
    if (!log) return res.status(404).json({ success: false, message: 'Log not found' });
    if (log.isFullyCompleted) return res.status(400).json({ success: false, message: 'Day already completed' });

    log.isFullyCompleted = true;
    log.completionPct = 100;
    log.completedAt = new Date();

    const plan = await WorkoutPlan.findById(log.plan);
    const xpEarned = plan ? plan.xpPerDay : XP_REWARDS.COMPLETE_WORKOUT_DAY;

    const user = await User.findById(req.user._id);
    const lastDate = user.lastWorkoutDate ? new Date(user.lastWorkoutDate) : null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    let streakBonus = 0;
    if (lastDate && lastDate >= yesterday && lastDate < today) {
      user.currentStreak += 1;
      streakBonus = Math.min(user.currentStreak * XP_REWARDS.STREAK_BONUS_PER_DAY, XP_REWARDS.MAX_STREAK_BONUS);
    } else if (!lastDate || lastDate < yesterday) {
      user.currentStreak = 1;
    }
    if (user.currentStreak > user.longestStreak) user.longestStreak = user.currentStreak;

    const totalXP = xpEarned + streakBonus;
    log.totalXPEarned = totalXP;

    const previousLevel = user.level;
    user.xp += totalXP;
    user.level = getLevelFromXP(user.xp);
    user.totalWorkoutsCompleted += 1;
    user.totalCaloriesBurned = (user.totalCaloriesBurned || 0) + log.totalCaloriesBurned;
    user.lastWorkoutDate = new Date();

    await Promise.all([log.save(), user.save()]);

    const leveledUp = user.level > previousLevel;
    res.status(200).json({
      success: true,
      xpEarned: totalXP,
      streakBonus,
      newXP: user.xp,
      newLevel: user.level,
      levelTitle: getLevelTitle(user.level),
      leveledUp,
      previousLevel,
      currentStreak: user.currentStreak,
      totalCaloriesBurned: log.totalCaloriesBurned,
    });
  } catch (err) { next(err); }
};
