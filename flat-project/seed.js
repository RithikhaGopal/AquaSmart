// ===================================
// SEED DATA — Run: node seed.js
// ===================================

const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

// Flat structure — models are in ./models/
const User = require('./models/User');
const { Farm, IrrigationLog, WaterAnalytics } = require('./models/Farm');

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/aquasmart';

const seed = async () => {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  await Promise.all([User.deleteMany(), Farm.deleteMany(), IrrigationLog.deleteMany(), WaterAnalytics.deleteMany()]);
  console.log('Cleared existing data');

  const admin = await User.create({ name: 'Admin User', email: 'admin@demo.com', password: 'admin123', role: 'admin' });

  const farmers = await User.create([
    { name: 'Ravi Kumar', email: 'ravi@demo.com', password: 'password123', role: 'farmer' },
    { name: 'Priya Singh', email: 'priya@demo.com', password: 'password123', role: 'farmer' },
    { name: 'John Farmer', email: 'farmer@demo.com', password: 'password123', role: 'farmer' },
  ]);
  console.log('✅ Created users');

  const crops = ['Wheat', 'Rice', 'Maize', 'Cotton'];
  const farms = [];
  for (const farmer of farmers) {
    for (let i = 0; i < 2; i++) {
      const farm = await Farm.create({
        farmerId: farmer._id,
        name: `Field ${String.fromCharCode(65 + i)}`,
        cropType: crops[Math.floor(Math.random() * crops.length)],
        soilMoisture: 40 + Math.floor(Math.random() * 40),
        area: 1.5 + Math.random() * 2,
        location: { district: 'Coimbatore', state: 'Tamil Nadu' },
        waterAllocationPriority: i + 1
      });
      farms.push(farm);
    }
  }
  console.log('✅ Created farms');

  for (const farm of farms) {
    for (let d = 0; d < 7; d++) {
      await IrrigationLog.create({
        farmId: farm._id,
        farmerId: farm.farmerId,
        waterUsed: 150 + Math.floor(Math.random() * 200),
        duration: 1800 + Math.floor(Math.random() * 1800),
        irrigationTime: new Date(Date.now() - d * 24 * 60 * 60 * 1000),
        status: 'completed',
        soilMoistureBefore: 35 + Math.floor(Math.random() * 20),
        soilMoistureAfter: 60 + Math.floor(Math.random() * 20),
        aiRecommended: Math.random() > 0.5
      });
    }
  }
  console.log('✅ Created irrigation logs');

  for (const farmer of farmers) {
    await WaterAnalytics.create({
      farmerId: farmer._id,
      totalWaterUsed: 5000 + Math.floor(Math.random() * 5000),
      totalWaterSaved: 1000 + Math.floor(Math.random() * 2000),
      efficiencyScore: 65 + Math.floor(Math.random() * 30),
      predictionAccuracy: 80 + Math.floor(Math.random() * 15),
      co2Reduced: 50 + Math.floor(Math.random() * 100),
    });
  }
  console.log('✅ Created analytics');

  console.log('\n🌊 Seed complete!');
  console.log('Demo: farmer@demo.com / password123  |  admin@demo.com / admin123');
  await mongoose.disconnect();
};

seed().catch(err => { console.error('Seed error:', err); process.exit(1); });
