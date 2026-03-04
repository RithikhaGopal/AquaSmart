// ===================================
// CONTROLLER: Farms
// ===================================

const { Farm } = require('../models/Farm');

/**
 * @route   GET /api/farms
 * @desc    Get all farms for current farmer
 */
const getFarms = async (req, res) => {
  try {
    const farms = await Farm.find({ farmerId: req.user.id }).sort({ waterAllocationPriority: 1 });
    res.json({ farms });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching farms', error: err.message });
  }
};

/**
 * @route   POST /api/farms
 * @desc    Create a new farm
 */
const createFarm = async (req, res) => {
  try {
    const { name, cropType, area, location, waterAllocationPriority } = req.body;
    const farm = await Farm.create({
      farmerId: req.user.id,
      name: name || 'My Farm',
      cropType: cropType || 'Wheat',
      area, location,
      waterAllocationPriority
    });
    res.status(201).json({ message: 'Farm created', farm });
  } catch (err) {
    res.status(500).json({ message: 'Error creating farm', error: err.message });
  }
};

/**
 * @route   PUT /api/farms/:id/pump
 * @desc    Toggle pump status
 */
const togglePump = async (req, res) => {
  try {
    const farm = await Farm.findOne({ _id: req.params.id, farmerId: req.user.id });
    if (!farm) return res.status(404).json({ message: 'Farm not found' });

    const newStatus = farm.pumpStatus === 'on' ? 'off' : 'on';
    farm.pumpStatus = newStatus;
    if (newStatus === 'on') farm.lastIrrigated = new Date();
    await farm.save();

    res.json({ message: `Pump turned ${newStatus}`, farm });
  } catch (err) {
    res.status(500).json({ message: 'Error toggling pump', error: err.message });
  }
};

/**
 * @route   GET /api/farms/distribution
 * @desc    Get water distribution plan for all farms (priority-based)
 */
const getDistribution = async (req, res) => {
  try {
    const farms = await Farm.find({ farmerId: req.user.id }).sort({ waterAllocationPriority: 1 });
    
    // Calculate distribution based on priority and crop water needs
    const cropWaterNeeds = {
      Rice: 1.5, Sugarcane: 1.4, Vegetables: 1.2, Maize: 1.1,
      Cotton: 1.0, Wheat: 0.9, Other: 1.0
    };

    const totalWeight = farms.reduce((sum, f) => sum + (cropWaterNeeds[f.cropType] || 1), 0);
    const distribution = farms.map(farm => ({
      farmId: farm._id,
      name: farm.name,
      cropType: farm.cropType,
      priority: farm.waterAllocationPriority,
      allocation: Math.round((cropWaterNeeds[farm.cropType] || 1) / totalWeight * 100),
      currentMoisture: farm.soilMoisture,
      pumpStatus: farm.pumpStatus
    }));

    res.json({ distribution });
  } catch (err) {
    res.status(500).json({ message: 'Error calculating distribution', error: err.message });
  }
};

module.exports = { getFarms, createFarm, togglePump, getDistribution };
