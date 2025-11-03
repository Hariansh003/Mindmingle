const Mood = require('../models/Mood');
const { handleError } = require('../utils/errorHandler');

/**
 * Get all moods for the authenticated user
 */
const getMoods = async (req, res) => {
  try {
    const moods = await Mood.find({ userId: req.userId })
      .sort({ date: -1 }) // Newest first
      .select('-__v');
    
    res.json({
      success: true,
      data: moods
    });
  } catch (error) {
    handleError(error, res, 'Server error while fetching moods', 500);
  }
};

/**
 * Create a new mood entry
 */
const createMood = async (req, res) => {
  try {
    const { mood, note, date } = req.body;

    const newMood = new Mood({
      userId: req.userId,
      mood: Number(mood),
      note: note || '',
      date: date ? new Date(date) : new Date()
    });

    await newMood.save();

    res.status(201).json({
      success: true,
      data: newMood
    });
  } catch (error) {
    handleError(error, res, 'Server error while creating mood', 500);
  }
};

/**
 * Delete a mood entry
 */
const deleteMood = async (req, res) => {
  try {
    const mood = await Mood.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId // Ensure user can only delete their own moods
    });

    if (!mood) {
      return res.status(404).json({
        success: false,
        message: 'Mood not found'
      });
    }

    res.json({
      success: true,
      message: 'Mood deleted successfully'
    });
  } catch (error) {
    handleError(error, res, 'Server error while deleting mood', 500);
  }
};

module.exports = {
  getMoods,
  createMood,
  deleteMood
};
