const express = require('express');
const router = express.Router();
const { getRecentActivity } = require('../controllers/activityLogController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.get('/', getRecentActivity);

module.exports = router;
