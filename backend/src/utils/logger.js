const ActivityLog = require('../models/ActivityLog');

const logActivity = async ({ action, userId, boardId, taskId = null, metadata = {} }) => {
  try {
    await ActivityLog.create({
      action,
      user: userId,
      board: boardId,
      task: taskId,
      metadata
    });
  } catch (error) {
    console.error('Failed to log activity:', error);
  }
};

module.exports = { logActivity };
