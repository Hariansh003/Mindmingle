const mongoose = require('mongoose');

const reminderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  time: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/ // HH:MM format
  },
  frequency: {
    type: String,
    enum: ['Daily', 'Weekly', 'Monthly', 'One-time'],
    default: 'Daily'
  },
  active: {
    type: Boolean,
    default: true
  },
  date: {
    type: Date, // For one-time reminders
    required: function() {
      return this.frequency === 'One-time';
    }
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Update updatedAt before saving
reminderSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Index for efficient queries
reminderSchema.index({ userId: 1, active: 1 });

module.exports = mongoose.model('Reminder', reminderSchema);

