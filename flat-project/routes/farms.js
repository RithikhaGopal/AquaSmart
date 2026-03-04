const express = require('express');
const router = express.Router();
const { getFarms, createFarm, togglePump, getDistribution } = require('../controllers/farmController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', getFarms);
router.post('/', createFarm);
router.put('/:id/pump', togglePump);
router.get('/distribution', getDistribution);

module.exports = router;
