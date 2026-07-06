const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date:     { type: Date, required: true },
  exercise: { type: String, required: true, trim: true, maxlength: 120 },
  sets:     { type: Number, min: 0, max: 999 },
  reps:     { type: Number, min: 0, max: 9999 },
  weight:   { type: Number, min: 0, max: 9999 },
  duration: { type: Number, min: 0, max: 9999 },
  notes:    { type: String, maxlength: 500 },
}, { timestamps: true });

module.exports = mongoose.model('Progress', progressSchema);
