const Board = require('../models/Board');
const Task = require('../models/Task');
const ActivityLog = require('../models/ActivityLog');
const { logActivity } = require('../utils/logger');

const getBoards = async (req, res) => {
  try {
    const boards = await Board.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: boards });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const getBoardById = async (req, res) => {
  res.status(200).json({ success: true, data: req.board });
};

const createBoard = async (req, res) => {
  try {
    const { title, description } = req.body;
    const board = await Board.create({
      title,
      description,
      owner: req.user._id
    });
    
    await logActivity({ action: 'Board Created', userId: req.user._id, boardId: board._id });
    
    res.status(201).json({ success: true, data: board });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const updateBoard = async (req, res) => {
  try {
    const board = req.board;
    board.title = req.body.title || board.title;
    board.description = req.body.description !== undefined ? req.body.description : board.description;
    
    const updatedBoard = await board.save();
    
    await logActivity({ action: 'Board Updated', userId: req.user._id, boardId: updatedBoard._id });
    
    res.status(200).json({ success: true, data: updatedBoard });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

const deleteBoard = async (req, res) => {
  try {
    const board = req.board;
    
    await Task.deleteMany({ board: board._id });
    await ActivityLog.deleteMany({ board: board._id });
    
    await board.deleteOne();
    
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { getBoards, getBoardById, createBoard, updateBoard, deleteBoard };
