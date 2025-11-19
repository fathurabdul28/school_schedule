const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  class: {
    type: String,
    required: true
  },
  day: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    required: true
  },
  time: {
    start: { type: String, required: true },
    end: { type: String, required: true }
  },
  subject: {
    type: String,
    required: true
  },
  teacher: {
    name: { type: String, required: true },
    teacherId: { type: String, required: true }
  },
  room: {
    type: String,
    required: true
  },
  duration: {
    type: Number, // in minutes
    required: true
  }
}, {
  timestamps: true
});

scheduleSchema.index({ class: 1, day: 1 });
scheduleSchema.index({ 'teacher.teacherId': 1, day: 1 });

module.exports = mongoose.model('Schedule', scheduleSchema);