const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { getTasks, createTask, updateTask, deleteTask } = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const { checkTaskOwnership } = require('../middleware/ownershipMiddleware');

const validateReq = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
     return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }
  next();
};

router.use(protect);

router.route('/')
  .get(getTasks)
  .post([
    body('title', 'Title is required').not().isEmpty(),
    body('boardId', 'Board ID is required').not().isEmpty(),
    body('status').optional().isIn(['todo', 'in-progress', 'done']),
    body('priority').optional().isIn(['low', 'medium', 'high'])
  ], validateReq, createTask);

router.route('/:id')
  .put([
    body('status').optional().isIn(['todo', 'in-progress', 'done']),
    body('priority').optional().isIn(['low', 'medium', 'high'])
  ], validateReq, checkTaskOwnership, updateTask)
  .delete(checkTaskOwnership, deleteTask);

module.exports = router;
