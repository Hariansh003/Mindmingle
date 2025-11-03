const Reminder = require('../models/Reminder');
const { handleError } = require('../utils/errorHandler');

/**
 * Get all reminders for the authenticated user
 */
const getReminders = async (req, res) => {
  try {
    const reminders = await Reminder.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .select('-__v');
    
    res.json({
      success: true,
      data: reminders
    });
  } catch (error) {
    handleError(error, res, 'Server error while fetching reminders', 500);
  }
};

/**
 * Create a new reminder
 */
const createReminder = async (req, res) => {
  try {
    const { title, time, frequency, active, date } = req.body;

    // Ensure userId is a valid ObjectId
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const reminderData = {
      userId: req.userId,
      title: title.trim(),
      time,
      frequency: frequency || 'Daily',
      active: active !== undefined ? active : true
    };

    // Only add date if frequency is One-time and date is provided and not empty
    if (frequency === 'One-time' && date && date.trim() !== '') {
      reminderData.date = new Date(date);
    }

    const newReminder = new Reminder(reminderData);
    await newReminder.save();

    res.status(201).json({
      success: true,
      data: newReminder
    });
  } catch (error) {
    handleError(error, res, 'Server error while creating reminder', 500);
  }
};

/**
 * Update a reminder
 */
const updateReminder = async (req, res) => {
  try {
    const { title, time, frequency, active, date } = req.body;

    const updateData = {};
    if (title !== undefined) updateData.title = title.trim();
    if (time !== undefined) updateData.time = time;
    if (frequency !== undefined) updateData.frequency = frequency;
    if (active !== undefined) updateData.active = active;
    if (date !== undefined) updateData.date = new Date(date);

    const reminder = await Reminder.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { $set: updateData },
      { new: true, runValidators: true }
    );

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    res.json({
      success: true,
      data: reminder
    });
  } catch (error) {
    handleError(error, res, 'Server error while updating reminder', 500);
  }
};

/**
 * Delete a reminder
 */
const deleteReminder = async (req, res) => {
  try {
    const reminder = await Reminder.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!reminder) {
      return res.status(404).json({
        success: false,
        message: 'Reminder not found'
      });
    }

    res.json({
      success: true,
      message: 'Reminder deleted successfully'
    });
  } catch (error) {
    handleError(error, res, 'Server error while deleting reminder', 500);
  }
};

module.exports = {
  getReminders,
  createReminder,
  updateReminder,
  deleteReminder
};
