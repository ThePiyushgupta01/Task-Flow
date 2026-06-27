const Board = require('../models/Board');
const Task = require('../models/Task');

const checkBoardOwnership = async (req, res, next) => {
  try {
    const board = await Board.findById(req.params.id);
    if (!board) {
      return res.status(404).json({ success: false, message: 'Board not found' });
    }
    if (board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'User not authorized to access this board' });
    }
    req.board = board;
    next();
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const checkTaskOwnership = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ success: false, message: 'Task not found' });
    }
    if (task.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'User not authorized to access this task' });
    }
    req.task = task;
    next();
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { checkBoardOwnership, checkTaskOwnership };
