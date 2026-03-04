// ===================================
// MODEL: Farm
// ===================================

const mongoose = require('mongoose');

const farmSchema = new mongoose.Schema({
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true,
    default: 'My Farm'
  },
  cropType: {
    type: String,
    enum: ['Wheat', 'Rice', 'Maize', 'Cotton', 'Sugarcane', 'Vegetables', 'Other'],
    required: true,
    default: 'Wheat'
  },
  soilMoisture: {
    type: Number,
    min: 0,
    max: 100,
    default: 50
  },
  area: {
    type: Number,  // In hectares
    default: 1.0
  },
  location: {
    district: { type: String, default: 'Unknown' },
    state: { type: String, default: 'Unknown' },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    }
  },
  pumpStatus: {
    type: String,
    enum: ['on', 'off', 'maintenance'],
    default: 'off'
  },
  lastIrrigated: {
    type: Date
  },
  waterAllocationPriority: {
    type: Number,
    default: 1,
    min: 1,
    max: 10
  }
}, { timestamps: true });

// ===================================
// MODEL: IrrigationLog
// ===================================

const irrigationLogSchema = new mongoose.Schema({
  farmId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Farm',
    required: true,
    index: true
  },
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    index: true
  },
  waterUsed: {
    type: Number,  // In liters
    default: 0,
    min: 0
  },
  irrigationTime: {
    type: Date,
    default: Date.now,
    index: true
  },
  duration: {
    type: Number,  // In seconds
    default: 0
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'scheduled', 'cancelled'],
    default: 'completed',
    index: true
  },
  soilMoistureBefore: {
    type: Number
  },
  soilMoistureAfter: {
    type: Number
  },
  aiRecommended: {
    type: Boolean,
    default: false
  },
  notes: {
    type: String,
    default: ''
  }
}, { timestamps: true });

// ===================================
// MODEL: WaterAnalytics
// ===================================

const waterAnalyticsSchema = new mongoose.Schema({
  farmerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
    index: true
  },
  totalWaterUsed: {
    type: Number,
    default: 0
  },
  totalWaterSaved: {
    type: Number,
    default: 0
  },
  efficiencyScore: {
    type: Number,
    default: 50,
    min: 0,
    max: 100
  },
  predictionAccuracy: {
    type: Number,
    default: 0
  },
  co2Reduced: {
    type: Number,  // In kg
    default: 0
  },
  badgeLevel: {
    type: String,
    enum: ['Seed Saver', 'Water Watcher', 'Water Saver', 'Eco Warrior', 'Water Champion'],
    default: 'Seed Saver'
  },
  monthlyData: [{
    month: String,
    year: Number,
    waterUsed: Number,
    waterSaved: Number
  }],
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Calculate badge based on efficiency score
waterAnalyticsSchema.methods.calculateBadge = function () {
  const score = this.efficiencyScore;
  if (score >= 90) return 'Water Champion';
  if (score >= 78) return 'Eco Warrior';
  if (score >= 65) return 'Water Saver';
  if (score >= 50) return 'Water Watcher';
  return 'Seed Saver';
};

module.exports = {
  Farm: mongoose.model('Farm', farmSchema),
  IrrigationLog: mongoose.model('IrrigationLog', irrigationLogSchema),
  WaterAnalytics: mongoose.model('WaterAnalytics', waterAnalyticsSchema)
};
