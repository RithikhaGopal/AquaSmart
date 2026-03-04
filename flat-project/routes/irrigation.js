// routes/irrigation.js
const express = require('express');
const router = express.Router();
const { createLog, getLogs, predict } = require('../controllers/irrigationController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/log', createLog);
router.get('/logs', getLogs);
router.post('/predict', predict);

module.exports = router;
