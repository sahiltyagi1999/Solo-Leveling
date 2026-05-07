const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema({
  user:         { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title:        { type: String, required: true },
  type:         { type: String, enum: ['weight','strength','endurance','habit','custom'], required: true },
  targetValue:  { type: Number },
  currentValue: { type: Number, default: 0 },
  unit:         { type: String },
  deadline:     { type: Date },
  isCompleted:  { type: Boolean, default: false },
  completedAt:  { type: Date },
  xpReward:     { type: Number, default: 100 },
  notes:        { type: String },
}, { timestamps: true });

goalSchema.index({ user: 1, isCompleted: 1 });

module.exports = mongoose.model('Goal', goalSchema);
