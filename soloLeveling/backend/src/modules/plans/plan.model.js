const mongoose = require('mongoose');

const planExerciseSchema = new mongoose.Schema({
  exercise:        { type: mongoose.Schema.Types.ObjectId, ref: 'Exercise', required: true },
  sets:            { type: Number, default: 3 },
  reps:            { type: String, default: '10-12' },
  restSeconds:     { type: Number, default: 60 },
  durationMinutes: { type: Number },
  notes:           { type: String },
  order:           { type: Number },
}, { _id: false });

const planDaySchema = new mongoose.Schema({
  dayNumber:  { type: Number, required: true },
  title:      { type: String },
  isRestDay:  { type: Boolean, default: false },
  focus:      { type: String },
  exercises:  [planExerciseSchema],
  estimatedCaloriesBurn: { type: Number, default: 0 },
}, { _id: false });

const planWeekSchema = new mongoose.Schema({
  weekNumber: { type: Number, required: true },
  days:       [planDaySchema],
}, { _id: false });

const workoutPlanSchema = new mongoose.Schema({
  name:          { type: String, required: true },
  slug:          { type: String, required: true, unique: true },
  description:   { type: String },
  gender:        { type: String, enum: ['male','female','unisex'], required: true },
  difficulty:    { type: String, enum: ['beginner','intermediate','advanced'], required: true },
  durationWeeks: { type: Number, required: true },
  daysPerWeek:   { type: Number, required: true },
  goal:          { type: String, enum: ['weight-loss','muscle-gain','recomposition','endurance','flexibility'] },
  bodyTypeNotes: { type: String },
  targetBodyFat: { type: String },
  weeks:         [planWeekSchema],
  totalXPReward: { type: Number, default: 500 },
  xpPerDay:      { type: Number, default: 50 },
  thumbnailUrl:  { type: String, default: '/images/plans/default.jpg' },
  isActive:      { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('WorkoutPlan', workoutPlanSchema);
