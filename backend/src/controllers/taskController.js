const Task = require('../models/Task');
const Board = require('../models/Board');
const { logActivity } = require('../utils/logger');

const getTasks = async (req, res) => {
  try {
    const { boardId, page = 1, limit = 50, priority, sortBy, search } = req.query;
    
    if (!boardId) {
      return res.status(400).json({ success: false, message: 'boardId is required' });
    }

    const board = await Board.findById(boardId);
    if (!board || board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized for this board' });
    }

    const query = { board: boardId };

    if (priority) {
      query.priority = priority;
    }

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }

    const sortOptions = {};
    if (sortBy === 'dueDate') {
      sortOptions.dueDate = 1;
    } else {
      sortOptions.createdAt = -1;
    }

    const tasks = await Task.find(query)
      .sort(sortOptions)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();

    const count = await Task.countDocuments(query);

    res.status(200).json({
      success: true,
      data: tasks,
      pagination: {
        totalPages: Math.ceil(count / limit),
        currentPage: parseInt(page),
        totalTasks: count
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate, estimatedEffort, boardId } = req.body;
    
    const board = await Board.findById(boardId);
    if (!board || board.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized for this board' });
    }

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      dueDate,
      estimatedEffort,
      board: boardId,
      owner: req.user._id
    });
    
    await logActivity({ action: 'Task Created', userId: req.user._id, boardId: boardId, taskId: task._id });
    
    res.status(201).json({ success: true, data: task });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateTask = async (req, res) => {
  try {
    const task = req.task; 
    
    const oldStatus = task.status;
    
    task.title = req.body.title || task.title;
    task.description = req.body.description !== undefined ? req.body.description : task.description;
    task.status = req.body.status || task.status;
    task.priority = req.body.priority || task.priority;
    task.dueDate = req.body.dueDate !== undefined ? req.body.dueDate : task.dueDate;
    task.estimatedEffort = req.body.estimatedEffort !== undefined ? req.body.estimatedEffort : task.estimatedEffort;

    const updatedTask = await task.save();
    
    if (oldStatus !== updatedTask.status) {
      await logActivity({ action: 'Task Status Changed', userId: req.user._id, boardId: updatedTask.board, taskId: updatedTask._id, metadata: { from: oldStatus, to: updatedTask.status } });
    } else {
      await logActivity({ action: 'Task Updated', userId: req.user._id, boardId: updatedTask.board, taskId: updatedTask._id });
    }

    res.status(200).json({ success: true, data: updatedTask });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const deleteTask = async (req, res) => {
  try {
    const task = req.task;
    
    await logActivity({ action: 'Task Deleted', userId: req.user._id, boardId: task.board, taskId: task._id });
    
    await task.deleteOne();
    
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getTasks, createTask, updateTask, deleteTask };
