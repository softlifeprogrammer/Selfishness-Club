const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['class', 'trainer'], required: true },
  name: { type: String, required: true },
  date: { type: String, required: true },
  time: { type: String, required: true },
  status: { type: String, enum: ['upcoming', 'cancelled', 'completed'], default: 'upcoming' },
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
