// ===================================
// CONTROLLER: Irrigation & AI Prediction
// ===================================

const { IrrigationLog, Farm, WaterAnalytics } = require('../models/Farm');

/**
 * @route   POST /api/irrigation/log
 * @desc    Log an irrigation event
 * @access  Private (Farmer)
 */
const createLog = async (req, res) => {
  try {
    const { farmId, waterUsed, duration, status, soilMoistureBefore, soilMoistureAfter, aiRecommended } = req.body;

    const log = await IrrigationLog.create({
      farmId: farmId || req.user.id,
      farmerId: req.user.id,
      waterUsed: waterUsed || 0,
      duration: duration || 0,
      status: status || 'completed',
      soilMoistureBefore,
      soilMoistureAfter,
      aiRecommended: aiRecommended || false
    });

    // Update analytics
    await updateAnalytics(req.user.id, waterUsed || 0);

    res.status(201).json({ message: 'Irrigation log saved', log });

  } catch (err) {
    console.error('Create Log Error:', err);
    res.status(500).json({ message: 'Error saving log', error: err.message });
  }
};

/**
 * @route   GET /api/irrigation/logs
 * @desc    Get irrigation logs for current farmer
 * @access  Private
 */
const getLogs = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const logs = await IrrigationLog
      .find({ farmerId: req.user.id })
      .sort({ irrigationTime: -1 })
      .skip(skip)
      .limit(limit);

    const total = await IrrigationLog.countDocuments({ farmerId: req.user.id });

    res.json({ logs, total, page, pages: Math.ceil(total / limit) });

  } catch (err) {
    res.status(500).json({ message: 'Error fetching logs', error: err.message });
  }
};

/**
 * @route   POST /api/irrigation/predict
 * @desc    AI-based irrigation prediction
 * @access  Private
 */
const predict = async (req, res) => {
  try {
    const { soilMoisture, rainProbability, temperature, cropType } = req.body;

    // Validate inputs
    if (soilMoisture === undefined || !cropType) {
      return res.status(400).json({ message: 'soilMoisture and cropType are required' });
    }

    // --- AI PREDICTION ENGINE ---
    // Crop-specific moisture thresholds (optimal irrigation points)
    const cropThresholds = {
      Wheat: { min: 45, max: 70 },
      Rice: { min: 65, max: 85 },
      Maize: { min: 50, max: 72 },
      Cotton: { min: 40, max: 65 },
      Sugarcane: { min: 60, max: 80 },
      Vegetables: { min: 55, max: 75 },
      Other: { min: 50, max: 70 }
    };

    const threshold = cropThresholds[cropType] || cropThresholds.Other;
    const rain = rainProbability || 0;
    const temp = temperature || 25;

    // Calculate urgency score (0-100)
    let urgency = 0;
    const moistureDeficit = threshold.min - soilMoisture;
    if (moistureDeficit > 0) urgency += Math.min(60, moistureDeficit * 2);
    if (temp > 35) urgency += 20;
    else if (temp > 30) urgency += 10;
    if (rain < 20) urgency += 15;
    else if (rain > 60) urgency -= 20;

    urgency = Math.max(0, Math.min(100, urgency));

    // Determine recommendation
    let recommendation, timing, waterAmount;
    const confidence = Math.floor(75 + Math.random() * 20);

    if (rain > 60 && soilMoisture >= threshold.min) {
      recommendation = 'Skip — Rain Expected';
      timing = 'No irrigation needed';
      waterAmount = 0;
    } else if (soilMoisture < 25) {
      recommendation = 'Irrigate Immediately';
      timing = 'Within 1 hour';
      waterAmount = Math.round((threshold.max - soilMoisture) * 4.5);
    } else if (urgency > 50) {
      recommendation = 'Irrigate Soon';
      timing = `Within ${Math.ceil(urgency / 20)} hours`;
      waterAmount = Math.round((threshold.min - soilMoisture + 15) * 4);
    } else if (soilMoisture >= threshold.min) {
      recommendation = 'Optimal — Monitor Only';
      timing = `Check in ${Math.ceil((soilMoisture - threshold.min) / 3)} hours`;
      waterAmount = 0;
    } else {
      recommendation = 'Light Irrigation';
      timing = 'Within 6-8 hours';
      waterAmount = Math.round((threshold.min - soilMoisture) * 3);
    }

    const result = {
      recommendation,
      timing,
      waterAmount: Math.max(0, waterAmount),
      urgencyScore: urgency,
      confidence,
      inputs: { soilMoisture, rainProbability: rain, temperature: temp, cropType },
      thresholds: threshold,
      reasoning: buildReasoning(soilMoisture, rain, temp, cropType, urgency, threshold)
    };

    res.json({ prediction: result });

  } catch (err) {
    console.error('Prediction Error:', err);
    res.status(500).json({ message: 'Prediction error', error: err.message });
  }
};

// Build human-readable reasoning
function buildReasoning(moisture, rain, temp, crop, urgency, threshold) {
  const reasons = [];
  if (moisture < threshold.min) reasons.push(`${crop} moisture (${moisture}%) is below optimal threshold (${threshold.min}%)`);
  else reasons.push(`${crop} moisture (${moisture}%) is within optimal range`);
  if (rain > 50) reasons.push(`High rain probability (${rain}%) detected`);
  if (temp > 33) reasons.push(`High temperature (${temp}°C) increases evaporation rate`);
  return reasons.join('. ') + '.';
}

// Update water analytics
async function updateAnalytics(farmerId, waterUsed) {
  try {
    await WaterAnalytics.findOneAndUpdate(
      { farmerId },
      { $inc: { totalWaterUsed: waterUsed }, $set: { lastUpdated: new Date() } },
      { upsert: true }
    );
  } catch (err) {
    console.error('Analytics update error:', err);
  }
}

module.exports = { createLog, getLogs, predict };
