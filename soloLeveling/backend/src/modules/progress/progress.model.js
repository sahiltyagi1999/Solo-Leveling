const mongoose = require('mongoose');

const exerciseLogSchema = new mongoose.Schema({
  exercise:           { type: mongoose.Schema.Types.ObjectId, ref: 'Exercise', required: true },
  usedAlternative:    { type: Boolean, default: false },
  alternativeExercise:{ type: mongoose.Schema.Types.ObjectId, ref: 'Exercise' },
  setsCompleted:      { type: Number, default: 0 },
  repsCompleted:      [{ type: Number }],
  weightUsed:         [{ type: Number }],
  durationMinutes:    { type: Number },
  caloriesBurned:     { type: Number, default: 0 },
  isCompleted:        { type: Boolean, default: false },
  skipped:            { type: Boolean, default: false },
  completedAt:        { type: Date },
}, { _id: true });

const dailyLogSchema = new mongoose.Schema({
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan:        { type: mongoose.Schema.Types.ObjectId, ref: 'WorkoutPlan', required: true },
  date:        { type: Date, required: true },
  weekNumber:  { type: Number, required: true },
  dayNumber:   { type: Number, required: true },
  isRestDay:   { type: Boolean, default: false },
  exerciseLogs:[exerciseLogSchema],
  totalCaloriesBurned: { type: Number, default: 0 },
  totalXPEarned:       { type: Number, default: 0 },
  isFullyCompleted:    { type: Boolean, default: false },
  completionPct:       { type: Number, default: 0 },
  completedAt:         { type: Date },
  notes:               { type: String },
}, { timestamps: true });

dailyLogSchema.index({ user: 1, date: -1 });
dailyLogSchema.index({ user: 1, plan: 1, weekNumber: 1, dayNumber: 1 }, { unique: true });

module.exports = mongoose.model('DailyLog', dailyLogSchema);
