const mongoose = require('mongoose');

const healthRecordSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  recordDate: {
    type: Date,
    required: true,
    default: Date.now
  },
  bloodPressure: {
    systolic: Number,
    diastolic: Number,
    pulse: Number
  },
  bloodSugar: {
    fasting: Number,
    postprandial: Number,
    random: Number
  },
  heartRate: Number,
  weight: Number,
  temperature: Number,
  medications: [{
    name: String,
    dosage: String,
    frequency: String,
    time: String,
    taken: { type: Boolean, default: false }
  }],
  symptoms: [String],
  notes: String,
  reminders: [{
    type: {
      type: String,
      enum: ['medication', 'checkup', 'exercise', 'other']
    },
    title: String,
    description: String,
    reminderTime: Date,
    isCompleted: { type: Boolean, default: false }
  }],
  mood: {
    type: String,
    enum: ['excellent', 'good', 'fair', 'poor']
  },
  appetite: {
    type: String,
    enum: ['good', 'normal', 'poor']
  },
  sleepQuality: {
    type: String,
    enum: ['good', 'normal', 'poor']
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('HealthRecord', healthRecordSchema);
