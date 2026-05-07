const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const bodyMeasurementsSchema = new mongoose.Schema({
  weight: { type: Number },   // kg
  height: { type: Number },   // cm
  chest:  { type: Number },   // cm
  waist:  { type: Number },
  hips:   { type: Number },
  bodyFatPct: { type: Number },
}, { _id: false });

const userSchema = new mongoose.Schema({
  name:        { type: String, required: [true, 'Name is required'], trim: true },
  email:       { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true },
  password:    { type: String, required: [true, 'Password is required'], minlength: 6, select: false },
  gender:      { type: String, enum: ['male', 'female'], required: [true, 'Gender is required'] },
  dateOfBirth: { type: Date },
  measurements: bodyMeasurementsSchema,

  // RPG Leveling
  xp:                    { type: Number, default: 0 },
  level:                 { type: Number, default: 1 },
  totalWorkoutsCompleted:{ type: Number, default: 0 },
  currentStreak:         { type: Number, default: 0 },
  longestStreak:         { type: Number, default: 0 },
  lastWorkoutDate:       { type: Date },
  totalCaloriesBurned:   { type: Number, default: 0 },

  activePlanId:    { type: mongoose.Schema.Types.ObjectId, ref: 'WorkoutPlan' },
  activeDietPlanId:{ type: mongoose.Schema.Types.ObjectId, ref: 'DietPlan' },

  avatar: { type: String, default: 'default.png' },
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model('User', userSchema);
