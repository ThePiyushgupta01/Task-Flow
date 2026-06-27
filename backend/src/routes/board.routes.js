const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { getBoards, getBoardById, createBoard, updateBoard, deleteBoard } = require('../controllers/boardController');
const { protect } = require('../middleware/authMiddleware');
const { checkBoardOwnership } = require('../middleware/ownershipMiddleware');

const validateReq = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
     return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }
  next();
};

router.use(protect);

router.route('/')
  .get(getBoards)
  .post([
    body('title', 'Title is required').not().isEmpty()
  ], validateReq, createBoard);

router.route('/:id')
  .get(checkBoardOwnership, getBoardById)
  .put(checkBoardOwnership, updateBoard)
  .delete(checkBoardOwnership, deleteBoard);

module.exports = router;
