const ActivityLog = require('../models/ActivityLog');

const getRecentActivity = async (req, res) => {
  try {
    const logs = await ActivityLog.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('board', 'title')
      .populate('task', 'title status');

    res.status(200).json({ success: true, data: logs });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getRecentActivity };
