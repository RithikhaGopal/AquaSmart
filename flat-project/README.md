# 💧 AquaSmart — Smart Irrigation & Water-Efficient Rural Distribution System

> **Hackathon Project** | Theme: Smart Agriculture & Rural Innovation

![AquaSmart Banner](https://via.placeholder.com/1200x300/020b18/00d4ff?text=AquaSmart+%E2%80%94+Smart+Irrigation+Platform)

## 🎯 Overview

AquaSmart is an IoT-inspired smart irrigation management web platform that **reduces water wastage by 30–40%** using:
- Real-time soil condition monitoring
- AI-powered irrigation prediction
- Multi-field water distribution planning
- Gamified sustainability tracking

---

## 🚀 Quick Start

### Prerequisites
- Node.js v16+
- MongoDB (local or Atlas)
- Modern browser

### 1. Clone & Install
```bash
git clone <repo-url>
cd aquasmart-irrigation-platform
npm install
```

### 2. Configure Environment
```bash
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

### 3. Seed Database (optional)
```bash
npm run seed
```

### 4. Start Server
```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

### 5. Open Browser
```
http://localhost:5000
```

---

## 🎮 Demo Login

| Role   | Email             | Password    |
|--------|-------------------|-------------|
| Farmer | farmer@demo.com   | password123 |
| Admin  | admin@demo.com    | admin123    |

> **Note:** The frontend works in full **demo mode** without a backend! Login and explore all features with simulated data.

---

## 🌟 Features

### 🔐 Authentication
- JWT-based login/register
- Role-based access (Farmer / Admin)
- Password hashing with bcrypt

### 📊 Smart Dashboard
- Live soil moisture heatmap (auto-refreshes)
- Animated water usage chart (7-day view)
- Real-time pump control with flow animation
- Water efficiency score ring

### 🤖 AI Irrigation Prediction
- Rule-based ML engine analyzing:
  - Soil moisture %
  - Rain probability %
  - Temperature (°C)
  - Crop type
- Interactive sliders for live parameter input
- Confidence score + prediction history chart

### 🗺️ Multi-Field Distribution
- Priority-based water allocation
- Animated flow visualization
- Per-field moisture tracking
- Allocation percentage bars

### 🏆 Gamification
- 5-tier badge system (Seed Saver → Water Champion)
- Progress bars to next badge
- Weekly efficiency targets

### 🌍 Sustainability Tracker
- CO₂ reduction metrics
- Money saved calculator
- Weekly savings trend chart
- Full badge collection display

### ⚙️ Admin Panel
- All farmers overview with efficiency scores
- Platform-wide consumption analytics
- Region/crop-type charts
- Auto-generated water efficiency reports

---

## 📁 Project Structure

```
aquasmart/
├── client/                  # Frontend (Pure HTML/CSS/JS)
│   ├── css/
│   │   └── style.css        # Glassmorphism design system
│   ├── js/
│   │   ├── main.js          # Landing page logic
│   │   ├── auth.js          # Login/Register
│   │   ├── dashboard.js     # Farmer dashboard
│   │   └── admin.js         # Admin panel
│   ├── index.html           # Landing page
│   ├── login.html           # Login
│   ├── register.html        # Register
│   ├── dashboard.html       # Farmer dashboard
│   └── admin.html           # Admin panel
│
├── server/                  # Backend (Node.js + Express)
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── farmController.js
│   │   ├── irrigationController.js
│   │   └── analyticsController.js
│   ├── models/
│   │   ├── User.js          # Mongoose schema
│   │   └── Farm.js          # Farm, IrrigationLog, WaterAnalytics
│   ├── routes/
│   │   ├── auth.js
│   │   ├── farms.js
│   │   ├── irrigation.js
│   │   ├── analytics.js
│   │   └── admin.js
│   ├── middleware/
│   │   └── auth.js          # JWT middleware
│   └── server.js            # Entry point
│
├── seed.js                  # Database seeder
├── package.json
├── .env.example
└── README.md
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |

### Farms
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/farms | Get farmer's farms |
| POST | /api/farms | Create farm |
| PUT | /api/farms/:id/pump | Toggle pump |
| GET | /api/farms/distribution | Water distribution plan |

### Irrigation
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/irrigation/log | Log irrigation event |
| GET | /api/irrigation/logs | Get history |
| POST | /api/irrigation/predict | AI prediction |

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/analytics/dashboard | Dashboard data |
| GET | /api/analytics/efficiency | Efficiency score |

### Admin (Admin only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/admin/farmers | All farmers |
| GET | /api/admin/stats | Platform stats |
| GET | /api/admin/report | Generate report |

---

## 🎨 Design System

- **Fonts:** Syne (display) + DM Sans (body)
- **Colors:** Blue `#00d4ff` + Green `#00ff88` eco-tech gradient
- **Style:** Glassmorphism + dark/light mode
- **Animations:** Particle.js, CSS keyframes, Chart.js
- **Responsive:** Mobile-first grid layout

---

## 📊 Database Schemas

### User
```js
{ name, email, password (hashed), role, isActive, lastLogin }
```

### Farm
```js
{ farmerId, name, cropType, soilMoisture, area, location, pumpStatus, waterAllocationPriority }
```

### IrrigationLog
```js
{ farmId, farmerId, waterUsed, duration, irrigationTime, status, soilMoistureBefore/After, aiRecommended }
```

### WaterAnalytics
```js
{ farmerId, totalWaterUsed, totalWaterSaved, efficiencyScore, predictionAccuracy, co2Reduced, badgeLevel }
```

---

## 🌟 Novelty Features

| Feature | Description |
|---------|-------------|
| 🤖 AI Prediction | Soil + weather + crop analysis |
| 🏆 Gamification | 5-tier badge system |
| 🌡️ Soil Heatmap | Live color-coded moisture grid |
| 💧 Flow Visualization | Animated water distribution |
| 🌍 Sustainability | CO₂ + savings tracker |
| 📱 SMS Simulation | Alert preview UI |
| 🌙 Dark/Light Mode | Full theme toggle |
| 📊 Efficiency Score | Dynamic 0-100 scoring ring |

---

Built with ❤️ for Hackathon — Smart Agriculture & Rural Innovation Theme
