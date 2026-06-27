const express = require('express');
const router = express.Router();
const { suggestEstimate } = require('../controllers/aiController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);
router.post('/suggest', suggestEstimate);

module.exports = router;
