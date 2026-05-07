const mongoose = require('mongoose');

const microNutrientSchema = new mongoose.Schema({
  vitaminA:   { type: Number }, // mcg
  vitaminC:   { type: Number }, // mg
  vitaminD:   { type: Number }, // IU
  vitaminE:   { type: Number }, // mg
  vitaminK:   { type: Number }, // mcg
  vitaminB12: { type: Number }, // mcg
  vitaminB6:  { type: Number }, // mg
  folate:     { type: Number }, // mcg
  iron:       { type: Number }, // mg
  calcium:    { type: Number }, // mg
  magnesium:  { type: Number }, // mg
  zinc:       { type: Number }, // mg
  potassium:  { type: Number }, // mg
  omega3:     { type: Number }, // g
}, { _id: false });

const foodItemSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  quantity: { type: String, required: true },
  calories: { type: Number, required: true },
  protein:  { type: Number, required: true },
  carbs:    { type: Number, required: true },
  fats:     { type: Number, required: true },
  fiber:    { type: Number },
  imageUrl: { type: String },   // food photo
  source:   { type: String },   // where to buy / food category tag
  microNutrients: microNutrientSchema,
}, { _id: false });

const mealSchema = new mongoose.Schema({
  mealName: { type: String, required: true },
  time:     { type: String },
  items:    [foodItemSchema],
  totalCalories: { type: Number },
  totalProtein:  { type: Number },
  totalCarbs:    { type: Number },
  totalFats:     { type: Number },
}, { _id: false });

const dietPlanSchema = new mongoose.Schema({
  name:           { type: String, required: true },
  slug:           { type: String, required: true, unique: true },
  associatedPlan: { type: mongoose.Schema.Types.ObjectId, ref: 'WorkoutPlan' },
  gender:         { type: String, enum: ['male','female','unisex'] },
  goal:           { type: String, enum: ['weight-loss','muscle-gain','recomposition','endurance','maintenance'] },
  calorieTarget:  { type: Number, required: true },
  proteinTarget:  { type: Number, required: true },
  carbTarget:     { type: Number, required: true },
  fatTarget:      { type: Number, required: true },
  meals:          [mealSchema],
  dailyMicroGoals: microNutrientSchema,
  hydrationLiters: { type: Number, default: 3 },
  notes:          { type: String },
}, { timestamps: true });

module.exports = mongoose.model('DietPlan', dietPlanSchema);
