// ===================================
// AQUASMART — SERVER ENTRY POINT
// Node.js + Express + MongoDB
// ===================================

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

const app = express();

// ---- MIDDLEWARE ----
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend (client folder is next to server.js)
app.use(express.static(path.join(__dirname, 'client')));

// Request logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// ---- DATABASE CONNECTION ----
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/aquasmart')
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.log('⚠️  MongoDB not connected:', err.message, '— running in demo mode'));

// ---- API ROUTES ----
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/farms',     require('./routes/farms'));
app.use('/api/irrigation',require('./routes/irrigation'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/admin',     require('./routes/admin'));

// ---- HEALTH CHECK ----
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'AquaSmart API',
    timestamp: new Date().toISOString(),
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// ---- SERVE FRONTEND (catch-all) ----
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'client', 'index.html'));
});

// ---- ERROR HANDLER ----
app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(500).json({ message: 'Internal server error', error: err.message });
});

// ---- START SERVER ----
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🌊 AquaSmart is running!`);
  console.log(`   → http://localhost:${PORT}`);
  console.log(`   → API: http://localhost:${PORT}/api/health\n`);
});

module.exports = app;
