// ===================================
// AQUASMART — DASHBOARD JS
// Complete dashboard logic
// ===================================

const API_BASE = 'http://localhost:5000/api';

// ---- AUTH CHECK ----
const token = localStorage.getItem('aquasmart-token');
const userStr = localStorage.getItem('aquasmart-user');
if (!token || !userStr) { window.location.href = 'login.html'; }
const user = JSON.parse(userStr || '{}');

// ---- THEME ----
const savedTheme = localStorage.getItem('aquasmart-theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
const themeBtn = document.getElementById('themeToggle');
if (themeBtn) {
  themeBtn.textContent = savedTheme === 'dark' ? '🌙' : '☀️';
  themeBtn.addEventListener('click', () => {
    const curr = document.documentElement.getAttribute('data-theme');
    const next = curr === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('aquasmart-theme', next);
    themeBtn.textContent = next === 'dark' ? '🌙' : '☀️';
  });
}

// ---- USER INFO ----
if (user.name) {
  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2);
  const avatarEl = document.getElementById('userAvatar');
  if (avatarEl) avatarEl.textContent = initials;
  const nameEl = document.getElementById('userName');
  if (nameEl) nameEl.textContent = user.name;
  const roleEl = document.getElementById('userRole');
  if (roleEl) roleEl.textContent = user.role === 'admin' ? '⚙️ Admin' : '🌾 Farmer';
  const greetEl = document.getElementById('greetName');
  if (greetEl) greetEl.textContent = user.name.split(' ')[0];
}

// ---- DATE ----
const dateEl = document.getElementById('currentDate');
if (dateEl) {
  const now = new Date();
  dateEl.textContent = now.toLocaleDateString('en-IN', { weekday:'long', year:'numeric', month:'long', day:'numeric' });
}

// ---- LOGOUT ----
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('aquasmart-token');
  localStorage.removeItem('aquasmart-user');
  window.location.href = 'login.html';
});

// ---- PAGE NAVIGATION ----
let currentPage = 'overview';
const pageInits = {};

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    const page = item.dataset.page;
    if (!page) return;
    
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    item.classList.add('active');

    document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
    const pageEl = document.getElementById('page-' + page);
    if (pageEl) pageEl.style.display = 'block';
    
    currentPage = page;
    if (pageInits[page]) pageInits[page]();
  });
});

// ---- LOADER ----
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) {
      loader.classList.add('fade-out');
      setTimeout(() => loader.style.display = 'none', 500);
    }
    initDashboard();
  }, 1200);
});

// ---- SIMULATED DATA ----
function getDemoData() {
  return {
    waterToday: Math.floor(320 + Math.random() * 100),
    avgMoisture: Math.floor(55 + Math.random() * 25),
    pumpSessions: Math.floor(3 + Math.random() * 5),
    effScore: Math.floor(72 + Math.random() * 20)
  };
}

function initDashboard() {
  const data = getDemoData();
  
  animateValue('waterToday', data.waterToday);
  animateValue('avgMoisture', data.avgMoisture);
  animateValue('pumpSessions', data.pumpSessions);
  animateValue('effScore', data.effScore);
  
  updateScoreRing(data.effScore);
  updateBadge(data.effScore);
  updateAICard();
  initWaterChart();
  generateDashHeatmap();
  loadLogs();
  
  // Auto-refresh stats
  setInterval(() => {
    const fresh = getDemoData();
    animateValue('waterToday', fresh.waterToday);
    animateValue('avgMoisture', fresh.avgMoisture);
    generateDashHeatmap();
  }, 8000);
}

function animateValue(id, target, suffix = '') {
  const el = document.getElementById(id);
  if (!el) return;
  const start = parseInt(el.textContent) || 0;
  const duration = 1200;
  const startTime = performance.now();
  
  requestAnimationFrame(function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(start + (target - start) * eased) + suffix;
    if (progress < 1) requestAnimationFrame(tick);
  });
}

// ---- SCORE RING ----
function updateScoreRing(score) {
  const ring = document.getElementById('scoreRingFill');
  const valEl = document.getElementById('scoreRingVal');
  const descEl = document.getElementById('scoreDesc');
  if (!ring) return;
  
  const circumference = 314;
  const offset = circumference - (score / 100) * circumference;
  
  setTimeout(() => { ring.style.strokeDashoffset = offset; }, 300);
  
  if (valEl) {
    setTimeout(() => animateValue('scoreRingVal', score), 300);
  }
  
  if (descEl) {
    const descriptions = ['Needs improvement', 'Good progress', 'Very efficient', 'Excellent! 🌟'];
    const idx = score < 50 ? 0 : score < 70 ? 1 : score < 85 ? 2 : 3;
    descEl.textContent = descriptions[idx];
  }
}

// ---- BADGE SYSTEM ----
function updateBadge(score) {
  const badges = [
    { icon: '🌱', name: 'Seed Saver', desc: 'Just getting started!', threshold: 0 },
    { icon: '💧', name: 'Water Watcher', desc: 'Learning the system', threshold: 50 },
    { icon: '🏅', name: 'Water Saver', desc: 'Consistent performer', threshold: 65 },
    { icon: '🥇', name: 'Eco Warrior', desc: 'Making real impact', threshold: 78 },
    { icon: '🏆', name: 'Water Champion', desc: 'Elite efficiency master!', threshold: 90 }
  ];
  
  let currentBadge = badges[0];
  let nextBadge = badges[1];
  
  for (let i = badges.length - 1; i >= 0; i--) {
    if (score >= badges[i].threshold) {
      currentBadge = badges[i];
      nextBadge = badges[i + 1] || badges[i];
      break;
    }
  }
  
  const iconEl = document.getElementById('badgeIcon');
  const nameEl = document.getElementById('badgeName');
  const descEl = document.getElementById('badgeDesc');
  const progEl = document.getElementById('badgeProgress');
  const effBadge = document.getElementById('effBadge');
  
  if (iconEl) iconEl.textContent = currentBadge.icon;
  if (nameEl) nameEl.textContent = currentBadge.name;
  if (descEl) descEl.textContent = currentBadge.desc;
  if (effBadge) effBadge.textContent = currentBadge.icon + ' ' + currentBadge.name;
  
  if (progEl) {
    const progress = nextBadge.threshold > 0 
      ? Math.min(100, ((score - currentBadge.threshold) / (nextBadge.threshold - currentBadge.threshold)) * 100)
      : 100;
    setTimeout(() => { progEl.style.width = progress + '%'; }, 500);
  }
}

// ---- AI RECOMMENDATION CARD ----
function updateAICard() {
  const moisture = Math.floor(40 + Math.random() * 40);
  const rain = Math.floor(10 + Math.random() * 50);
  const temp = Math.floor(22 + Math.random() * 15);
  const crops = ['Wheat', 'Rice', 'Maize', 'Cotton'];
  const crop = crops[Math.floor(Math.random() * crops.length)];
  
  const inputsEl = document.getElementById('aiInputs');
  if (inputsEl) {
    inputsEl.innerHTML = `
      <span class="ai-chip">💧 ${moisture}% moisture</span>
      <span class="ai-chip">🌧️ ${rain}% rain</span>
      <span class="ai-chip">🌡️ ${temp}°C</span>
      <span class="ai-chip">🌾 ${crop}</span>
    `;
  }
  
  const result = aiLogic(moisture, rain, temp, crop);
  const timingEl = document.getElementById('aiTiming');
  const reasonEl = document.getElementById('aiReason');
  if (timingEl) timingEl.textContent = result.timing;
  if (reasonEl) reasonEl.textContent = result.reason;
}

// AI Logic - simple rule-based prediction
function aiLogic(moisture, rain, temp, crop) {
  const cropThresholds = { Wheat: 50, Rice: 70, Maize: 55, Cotton: 45, Sugarcane: 65, Vegetables: 60 };
  const threshold = cropThresholds[crop] || 55;
  
  if (moisture >= threshold && rain > 40) {
    return { timing: '✅ Skip — Rain Expected', reason: `${crop} soil is at ${moisture}% (above threshold). ${rain}% rain probability detected. Save water today!` };
  } else if (moisture < 30) {
    return { timing: '⚠️ Irrigate Immediately', reason: `Critical: ${crop} soil at ${moisture}% — well below ${threshold}% threshold. High temperature (${temp}°C) accelerating water loss.` };
  } else if (moisture < threshold) {
    const hrs = Math.round((threshold - moisture) / 5);
    return { timing: `🕐 Irrigate in ${hrs} hours`, reason: `${crop} needs water at ${threshold}% threshold. Current: ${moisture}%. ${temp > 32 ? 'High temp increases urgency.' : 'Moderate conditions detected.'}` };
  } else {
    return { timing: '✅ Optimal — No Action', reason: `${crop} moisture (${moisture}%) is above ${threshold}% threshold. Weather looks favorable. Check again in 12h.` };
  }
}

// ---- WATER CHART ----
let waterChartInst = null;

function initWaterChart() {
  const ctx = document.getElementById('waterChart');
  if (!ctx) return;
  if (waterChartInst) waterChartInst.destroy();
  
  const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Today'];
  const used = [420, 380, 450, 390, 410, 350, 320];
  const saved = [180, 220, 150, 210, 190, 250, 280];
  
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
  const textColor = isDark ? '#4a7a99' : '#7ab0cc';
  
  waterChartInst = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Water Used (L)',
          data: used,
          backgroundColor: 'rgba(0,212,255,0.6)',
          borderColor: '#00d4ff',
          borderWidth: 1,
          borderRadius: 6,
        },
        {
          label: 'Water Saved (L)',
          data: saved,
          backgroundColor: 'rgba(0,255,136,0.5)',
          borderColor: '#00ff88',
          borderWidth: 1,
          borderRadius: 6,
          type: 'line',
          fill: false,
          tension: 0.4,
          pointBackgroundColor: '#00ff88',
          pointRadius: 4,
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: textColor, font: { family: 'DM Sans', size: 11 } } }
      },
      scales: {
        x: { grid: { color: gridColor }, ticks: { color: textColor } },
        y: { grid: { color: gridColor }, ticks: { color: textColor } }
      }
    }
  });
}

// ---- HEATMAP ----
function generateDashHeatmap() {
  const grid = document.getElementById('dashHeatmap');
  if (!grid) return;
  const existing = grid.querySelectorAll('.heatmap-cell');
  
  if (existing.length === 0) {
    for (let i = 0; i < 96; i++) {
      const cell = document.createElement('div');
      cell.className = 'heatmap-cell';
      const m = Math.random();
      cell.style.background = moistureColor(m);
      grid.appendChild(cell);
    }
  } else {
    existing.forEach(cell => {
      if (Math.random() > 0.7) {
        cell.style.background = moistureColor(Math.random());
      }
    });
  }
}

function moistureColor(val) {
  if (val < 0.2) return '#ff4444';
  if (val < 0.4) return '#ffb347';
  if (val < 0.6) return '#ffd700';
  if (val < 0.8) return '#00d4ff';
  return '#00ff88';
}

// ---- PUMP CONTROL ----
let pumpActive = false;
let pumpTimer = null;
let pumpSeconds = 0;

function togglePump() { _togglePump('pumpBtn', 'pumpStatus', 'pumpInfo', 'waterFlowFill', 'flowLabel'); }
function togglePump2() { _togglePump('pumpBtn2', 'pumpStatus2', 'pumpTimer', 'waterFlowFill2', null); }

function _togglePump(btnId, statusId, infoId, flowId, flowLabelId) {
  pumpActive = !pumpActive;
  const btn = document.getElementById(btnId);
  const status = document.getElementById(statusId);
  const info = document.getElementById(infoId);
  const flow = document.getElementById(flowId);
  const flowLabel = flowLabelId ? document.getElementById(flowLabelId) : null;
  
  if (pumpActive) {
    if (btn) btn.classList.add('active');
    if (status) { status.textContent = 'ACTIVE'; status.classList.add('active'); }
    if (info) info.textContent = 'Pump running...';
    if (flow) flow.style.width = '100%';
    if (flowLabel) flowLabel.textContent = 'Flow: 12 L/min';
    
    // Save log
    const log = {
      time: new Date().toLocaleTimeString(),
      field: 'Field A',
      duration: '--',
      water: '--',
      moistureAfter: '--',
      status: 'on'
    };
    addLogEntry(log);
    addAlertEntry('✅ Pump activated — Field A. Flow rate: 12 L/min');
    
    // Start timer
    pumpSeconds = 0;
    if (pumpTimer) clearInterval(pumpTimer);
    pumpTimer = setInterval(() => {
      pumpSeconds++;
      const mm = String(Math.floor(pumpSeconds / 60)).padStart(2,'0');
      const ss = String(pumpSeconds % 60).padStart(2,'0');
      if (info) info.textContent = `Running: ${mm}:${ss}`;
    }, 1000);
    
    // Auto-save irrigation log to server
    saveIrrigationLog({ farmId: user.id || 'demo', waterUsed: 0, status: 'active' });
    
  } else {
    if (btn) btn.classList.remove('active');
    if (status) { status.textContent = 'OFF'; status.classList.remove('active'); }
    const totalWater = Math.round(pumpSeconds * 0.2);
    if (info) info.textContent = `Last run: ${pumpSeconds}s — ${totalWater}L used`;
    if (flow) flow.style.width = '0';
    if (flowLabel) flowLabel.textContent = 'Flow: 0 L/min';
    
    clearInterval(pumpTimer);
    
    const log = {
      time: new Date().toLocaleTimeString(),
      field: 'Field A',
      duration: pumpSeconds + 's',
      water: totalWater + 'L',
      moistureAfter: (55 + Math.floor(Math.random() * 20)) + '%',
      status: 'off'
    };
    addLogEntry(log);
    addAlertEntry(`⛔ Pump stopped — ${totalWater}L used in ${pumpSeconds}s`);
    
    saveIrrigationLog({ farmId: user.id || 'demo', waterUsed: totalWater, status: 'completed' });
  }
}

// ---- IRRIGATION LOGS ----
const localLogs = [];

function addLogEntry(log) {
  localLogs.unshift(log);
  renderLogs();
}

function loadLogs() {
  if (localLogs.length === 0) {
    // Add sample logs
    const samples = [
      { time: '06:30 AM', field: 'Field B', duration: '45min', water: '230L', moistureAfter: '72%', status: 'off' },
      { time: '08:00 AM', field: 'Field A', duration: '30min', water: '180L', moistureAfter: '68%', status: 'off' },
      { time: '11:00 AM', field: 'Field C', duration: '20min', water: '120L', moistureAfter: '61%', status: 'off' },
    ];
    samples.forEach(s => localLogs.push(s));
  }
  renderLogs();
}

function renderLogs() {
  const tbody = document.getElementById('logBody');
  if (!tbody) return;
  tbody.innerHTML = localLogs.slice(0,10).map(l => `
    <tr>
      <td>${l.time}</td>
      <td>${l.field}</td>
      <td>${l.duration}</td>
      <td>${l.water}</td>
      <td>${l.moistureAfter}</td>
      <td><span class="status-badge ${l.status}">${l.status.toUpperCase()}</span></td>
    </tr>
  `).join('');
}

// ---- ALERTS ----
function addAlertEntry(msg) {
  const alertLog = document.getElementById('alertLog');
  if (!alertLog) return;
  const div = document.createElement('div');
  div.style.cssText = 'background:var(--bg-card);border:1px solid var(--glass-border);border-radius:8px;padding:0.5rem 0.75rem;font-size:0.82rem;color:var(--text-secondary);animation:fadeIn 0.3s ease;';
  div.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  alertLog.insertBefore(div, alertLog.firstChild);
}

function sendSMSAlert() {
  const msgs = [
    '⚠️ Field A: Soil moisture critical (19%). Immediate irrigation needed!',
    '🌧️ Rain forecast tomorrow. Skipping tonight\'s schedule.',
    '✅ Irrigation completed. Field B moisture now at 74%.',
    '🏆 Weekly target achieved! You earned 40L savings badge.',
  ];
  addAlertEntry(msgs[Math.floor(Math.random() * msgs.length)]);
}

function startScheduledPump() {
  addAlertEntry('⚙️ Settings applied. Next irrigation scheduled as configured.');
}

// ---- AI PREDICTION PAGE ----
function updateAISlider(el, valId) {
  const span = document.getElementById(valId);
  if (span) span.textContent = el.value + (valId.includes('Temp') ? '°C' : '%');
}

let aiHistChartInst = null;

function runAIPrediction() {
  const moisture = parseInt(document.getElementById('aiSoilInput').value);
  const rain = parseInt(document.getElementById('aiRainInput').value);
  const temp = parseInt(document.getElementById('aiTempInput').value);
  const crop = document.getElementById('aiCropInput').value;
  
  const result = aiLogic(moisture, rain, temp, crop);
  
  const waterNeeded = Math.max(0, Math.round((70 - moisture) * 4.5));
  const timeWindow = moisture < 35 ? 'Urgent' : moisture < 55 ? '2-6 hours' : '8-12 hours';
  const confidence = Math.floor(78 + Math.random() * 18);
  
  const confBadge = document.getElementById('aiConfBadge');
  if (confBadge) confBadge.textContent = confidence + '% Confidence';
  
  const card = document.getElementById('aiResultCard');
  if (card) {
    card.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:1rem;">
        <div class="ai-card">
          <div style="font-size:1.5rem;font-weight:800;color:var(--accent-green);font-family:var(--font-display);">${result.timing}</div>
          <div style="font-size:0.85rem;color:var(--text-secondary);margin-top:0.5rem;line-height:1.6;">${result.reason}</div>
        </div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:1rem;">
          <div style="text-align:center;padding:0.75rem;background:var(--bg-card);border:1px solid var(--glass-border);border-radius:8px;">
            <div style="font-size:1.2rem;font-weight:800;font-family:var(--font-display);color:var(--accent-blue);">${waterNeeded}L</div>
            <div style="font-size:0.7rem;color:var(--text-muted);">Recommended</div>
          </div>
          <div style="text-align:center;padding:0.75rem;background:var(--bg-card);border:1px solid var(--glass-border);border-radius:8px;">
            <div style="font-size:1.2rem;font-weight:800;font-family:var(--font-display);color:var(--accent-teal);">${timeWindow}</div>
            <div style="font-size:0.7rem;color:var(--text-muted);">Time Window</div>
          </div>
          <div style="text-align:center;padding:0.75rem;background:var(--bg-card);border:1px solid var(--glass-border);border-radius:8px;">
            <div style="font-size:1.2rem;font-weight:800;font-family:var(--font-display);color:var(--accent-green);">${confidence}%</div>
            <div style="font-size:0.7rem;color:var(--text-muted);">Confidence</div>
          </div>
        </div>
      </div>
    `;
  }
  
  // Update chart
  initAIHistChart();
}

function initAIHistChart() {
  const ctx = document.getElementById('aiHistChart');
  if (!ctx) return;
  if (aiHistChartInst) aiHistChartInst.destroy();
  
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColor = isDark ? '#4a7a99' : '#7ab0cc';
  const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
  
  aiHistChartInst = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Day 1','Day 2','Day 3','Day 4','Day 5','Day 6','Today'],
      datasets: [
        { label: 'Actual Moisture', data: [45,52,38,62,55,48,parseInt(document.getElementById('aiSoilInput')?.value||45)], borderColor:'#00d4ff', tension:0.4, fill:false, pointRadius:4 },
        { label: 'AI Predicted', data: [43,54,36,65,53,50,parseInt(document.getElementById('aiSoilInput')?.value||45)+3], borderColor:'#00ff88', tension:0.4, fill:false, borderDash:[5,5], pointRadius:4 }
      ]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: textColor } } },
      scales: { x: { grid: { color: gridColor }, ticks: { color: textColor } }, y: { grid: { color: gridColor }, ticks: { color: textColor } } }
    }
  });
}

// ---- FIELDS PAGE ----
pageInits['fields'] = () => {
  initFieldsPage();
};

function initFieldsPage() {
  const fields = [
    { name: 'Field A', crop: 'Wheat', area: '2.5 ha', moisture: 68, priority: 1, allocation: 40 },
    { name: 'Field B', crop: 'Rice', area: '1.8 ha', moisture: 42, priority: 2, allocation: 30 },
    { name: 'Field C', crop: 'Maize', area: '3.2 ha', moisture: 75, priority: 3, allocation: 20 },
    { name: 'Field D', crop: 'Cotton', area: '1.5 ha', moisture: 55, priority: 4, allocation: 10 },
  ];
  
  const listEl = document.getElementById('fieldList');
  if (listEl) {
    listEl.innerHTML = fields.map(f => `
      <div class="field-item">
        <span class="field-name">${f.name}</span>
        <div class="field-bar-wrap">
          <div class="field-bar" style="width:0" data-width="${f.allocation}"></div>
        </div>
        <span class="field-pct">${f.allocation}%</span>
      </div>
    `).join('');
    
    setTimeout(() => {
      listEl.querySelectorAll('.field-bar').forEach(bar => {
        bar.style.width = bar.dataset.width + '%';
      });
    }, 100);
  }
  
  const detailsEl = document.getElementById('fieldDetails');
  if (detailsEl) {
    detailsEl.innerHTML = fields.map(f => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:0.6rem 0.75rem;background:var(--bg-card);border:1px solid var(--glass-border);border-radius:8px;margin-bottom:0.5rem;">
        <div>
          <div style="font-weight:700;font-size:0.85rem;">${f.name}</div>
          <div style="font-size:0.72rem;color:var(--text-muted);">${f.crop} · ${f.area} · Priority ${f.priority}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-family:var(--font-display);font-size:1rem;font-weight:800;color:${f.moisture > 60 ? 'var(--accent-green)' : f.moisture > 40 ? 'var(--accent-warn)' : 'var(--accent-danger)'};">${f.moisture}%</div>
          <div style="font-size:0.7rem;color:var(--text-muted);">Moisture</div>
        </div>
      </div>
    `).join('');
  }
  
  // Flow visualization
  const flowEl = document.getElementById('flowChart');
  if (flowEl) {
    flowEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;gap:0;flex-wrap:wrap;gap:0.5rem;">
        <div style="padding:0.5rem 1rem;background:rgba(0,212,255,0.15);border:1px solid rgba(0,212,255,0.3);border-radius:8px;font-size:0.8rem;font-weight:700;color:var(--accent-blue);">🌊 Water Source</div>
        ${fields.map((f,i) => `
          <div style="display:flex;align-items:center;gap:0.5rem;">
            <div style="color:var(--accent-blue);font-size:1.2rem;animation:flowArrow 1s ${i*0.3}s infinite;">→</div>
            <div style="padding:0.5rem 0.75rem;background:rgba(0,255,136,0.08);border:1px solid rgba(0,255,136,0.2);border-radius:8px;font-size:0.75rem;font-weight:600;">
              <div>${f.name}</div>
              <div style="font-size:0.65rem;color:var(--text-muted);">${f.allocation}%</div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    
    const style = document.createElement('style');
    style.textContent = '@keyframes flowArrow{0%,100%{opacity:0.3;transform:translateX(0)}50%{opacity:1;transform:translateX(4px)}}';
    document.head.appendChild(style);
  }
}

// ---- ANALYTICS PAGE ----
pageInits['analytics'] = () => initAnalyticsPage();

function initAnalyticsPage() {
  animateValue('savedLiters', 48200);
  setTimeout(() => {
    const moneyEl = document.getElementById('savedMoney');
    if (moneyEl) moneyEl.textContent = '₹2,410';
    const co2El = document.getElementById('co2Saved');
    if (co2El) animateValue('co2Saved', 124);
    const accEl = document.getElementById('predAcc');
    if (accEl) accEl.textContent = '94%';
  }, 100);
  
  initMonthlyChart();
  initCropChart();
}

let monthlyChartInst = null;
function initMonthlyChart() {
  const ctx = document.getElementById('monthlyChart');
  if (!ctx) return;
  if (monthlyChartInst) monthlyChartInst.destroy();
  
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColor = isDark ? '#4a7a99' : '#7ab0cc';
  const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
  
  monthlyChartInst = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
      datasets: [{
        label: 'Water Used (kL)',
        data: [12,15,11,9,14,18,20,22,17,13,10,8],
        borderColor: '#00d4ff',
        backgroundColor: 'rgba(0,212,255,0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointBackgroundColor: '#00d4ff',
      }, {
        label: 'Water Saved (kL)',
        data: [3,4,5,6,4,3,3,2,4,5,6,7],
        borderColor: '#00ff88',
        backgroundColor: 'rgba(0,255,136,0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointBackgroundColor: '#00ff88',
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: textColor } } },
      scales: { x: { grid:{color:gridColor}, ticks:{color:textColor} }, y: { grid:{color:gridColor}, ticks:{color:textColor} } }
    }
  });
}

let cropChartInst = null;
function initCropChart() {
  const ctx = document.getElementById('cropChart');
  if (!ctx) return;
  if (cropChartInst) cropChartInst.destroy();
  
  cropChartInst = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Wheat', 'Rice', 'Maize', 'Cotton'],
      datasets: [{
        data: [35, 28, 22, 15],
        backgroundColor: ['rgba(0,212,255,0.8)', 'rgba(0,255,136,0.8)', 'rgba(0,229,200,0.8)', 'rgba(255,179,71,0.8)'],
        borderWidth: 0,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { position:'bottom', labels: { color: '#4a7a99', font: { size: 11 } } } }
    }
  });
}

// ---- SUSTAINABILITY PAGE ----
pageInits['sustainability'] = () => initSustainPage();

function initSustainPage() {
  const items = [
    { label: '💧 Total Water Saved', val: '48,200 L' },
    { label: '🌿 CO₂ Equivalent Reduced', val: '124 kg' },
    { label: '🌱 Trees Equivalent', val: '6 trees' },
    { label: '⚡ Energy Saved (Pump)', val: '18 kWh' },
    { label: '💰 Estimated Savings', val: '₹2,410' },
    { label: '🏆 Efficiency Rank', val: 'Top 15%' },
  ];
  
  const sustain = document.getElementById('sustainItems');
  if (sustain) {
    sustain.innerHTML = items.map(item => `
      <div class="sustain-item">
        <span class="sustain-label">${item.label}</span>
        <span class="sustain-val">${item.val}</span>
      </div>
    `).join('');
  }
  
  const allBadges = [
    { icon: '🌱', name: 'Seed Saver', earned: true },
    { icon: '💧', name: 'Water Watcher', earned: true },
    { icon: '🏅', name: 'Water Saver', earned: true },
    { icon: '🥇', name: 'Eco Warrior', earned: false },
    { icon: '🏆', name: 'Water Champion', earned: false },
  ];
  
  const badgeColl = document.getElementById('badgeCollection');
  if (badgeColl) {
    badgeColl.innerHTML = allBadges.map(b => `
      <div style="text-align:center;padding:0.75rem;background:${b.earned ? 'rgba(255,179,71,0.1)' : 'var(--bg-card)'};border:1px solid ${b.earned ? 'rgba(255,179,71,0.3)' : 'var(--glass-border)'};border-radius:12px;width:80px;opacity:${b.earned ? '1' : '0.4'};">
        <div style="font-size:1.8rem;">${b.icon}</div>
        <div style="font-size:0.65rem;font-weight:700;margin-top:0.3rem;color:${b.earned ? 'var(--accent-warn)' : 'var(--text-muted)'};">${b.name}</div>
      </div>
    `).join('');
  }
  
  initSustainChart();
}

let sustainChartInst = null;
function initSustainChart() {
  const ctx = document.getElementById('sustainChart');
  if (!ctx) return;
  if (sustainChartInst) sustainChartInst.destroy();
  
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColor = isDark ? '#4a7a99' : '#7ab0cc';
  const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
  
  sustainChartInst = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Week 1','Week 2','Week 3','Week 4'],
      datasets: [{
        label: 'Water Saved (L)',
        data: [8200, 11400, 13800, 14800],
        backgroundColor: 'rgba(0,255,136,0.6)',
        borderColor: '#00ff88',
        borderWidth: 1,
        borderRadius: 8,
      }]
    },
    options: {
      responsive: true, maintainAspectRatio: false,
      plugins: { legend: { labels: { color: textColor } } },
      scales: { x: { grid:{color:gridColor}, ticks:{color:textColor} }, y: { grid:{color:gridColor}, ticks:{color:textColor} } }
    }
  });
}

// ---- SAVE LOG TO API ----
async function saveIrrigationLog(data) {
  try {
    await fetch(`${API_BASE}/irrigation/log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(data)
    });
  } catch (e) { /* demo mode */ }
}

function refreshData() {
  const fresh = getDemoData();
  animateValue('waterToday', fresh.waterToday);
  animateValue('avgMoisture', fresh.avgMoisture);
  updateAICard();
  generateDashHeatmap();
  updateScoreRing(fresh.effScore);
  updateBadge(fresh.effScore);
}
