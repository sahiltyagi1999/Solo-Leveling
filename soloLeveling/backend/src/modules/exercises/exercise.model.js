const mongoose = require('mongoose');

const instructionStepSchema = new mongoose.Schema({
  stepNumber: { type: Number, required: true },
  text:       { type: String, required: true },
}, { _id: false });

const exerciseSchema = new mongoose.Schema({
  name:            { type: String, required: true, unique: true, trim: true },
  slug:            { type: String, required: true, unique: true },
  primaryMuscle:   { type: String, required: true },
  secondaryMuscles:[ { type: String } ],
  muscleGroup:     { type: String, required: true }, // chest, back, shoulders, arms, legs, glutes, core, cardio
  equipment:       { type: String, enum: ['barbell','dumbbell','bodyweight','cable','machine','resistance-band','kettlebell','none'], required: true },
  suitableFor:     [{ type: String, enum: ['male','female'] }],
  difficultyLevel: { type: String, enum: ['beginner','intermediate','advanced'], required: true },
  imageUrl:        { type: String, default: '/images/exercises/default.jpg' },
  gifUrl:          { type: String },
  videoUrl:        { type: String },
  instructions:    [instructionStepSchema],
  tips:            [{ type: String }],
  commonMistakes:  [{ type: String }],
  metValue:        { type: Number, required: true },
  caloriesPerMinute: { type: Number },
  alternativeTo:   [{ type: mongoose.Schema.Types.ObjectId, ref: 'Exercise' }],
}, { timestamps: true });

exerciseSchema.index({ muscleGroup: 1, difficultyLevel: 1 });
exerciseSchema.index({ primaryMuscle: 1 });

module.exports = mongoose.model('Exercise', exerciseSchema);
