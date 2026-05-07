const mongoose = require('mongoose');

// Links a fitness goal type to a curated workout + diet plan combo
const goalPlanSchema = new mongoose.Schema({
  // The goal category shown to the user on plan selection
  goalType: {
    type: String,
    enum: ['weight-loss', 'muscle-gain', 'lean-muscle', 'bulk', 'endurance', 'flexibility'],
    required: true,
  },
  gender:     { type: String, enum: ['male', 'female', 'unisex'], required: true },
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], required: true },

  // Display info
  title:       { type: String, required: true },   // "Lean & Toned - Beginner Female"
  description: { type: String },
  imageUrl:    { type: String },
  tags:        [{ type: String }],                 // ['fat-loss', 'toning', 'cardio']

  // Body type physics guidance
  bodyTypes: [{
    type:        { type: String },                 // 'ectomorph' | 'mesomorph' | 'endomorph' | 'pear' | 'apple' | 'hourglass'
    description: { type: String },
    adjustments: { type: String },                 // e.g. "Add 20min cardio post-workout"
  }],

  // Targets
  calorieAdjustment: { type: String },             // "+300 kcal surplus" or "-400 kcal deficit"
  proteinMultiplier: { type: Number, default: 2 }, // g per kg bodyweight
  focusMuscles:      [{ type: String }],

  // Linked plans
  workoutPlanId: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkoutPlan' },
  dietPlanId:    { type: mongoose.Schema.Types.ObjectId, ref: 'DietPlan' },

  // XP
  totalXPReward: { type: Number, default: 500 },
}, { timestamps: true });

goalPlanSchema.index({ goalType: 1, gender: 1, difficulty: 1 });

module.exports = mongoose.model('GoalPlan', goalPlanSchema);
