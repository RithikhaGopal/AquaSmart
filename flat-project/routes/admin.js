// routes/admin.js
const express = require('express');
const router = express.Router();
const { getAllFarmers, getAdminStats, generateReport } = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.use(authorize('admin'));

router.get('/farmers', getAllFarmers);
router.get('/stats', getAdminStats);
router.get('/report', generateReport);

module.exports = router;
