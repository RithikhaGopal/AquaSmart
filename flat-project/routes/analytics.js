// routes/analytics.js
const express = require('express');
const router = express.Router();
const { getDashboard, getEfficiencyScore } = require('../controllers/analyticsController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/dashboard', getDashboard);
router.get('/efficiency', getEfficiencyScore);

module.exports = router;
