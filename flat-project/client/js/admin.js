// ===================================
// AQUASMART — ADMIN JS
// Farmers are loaded from shared
// localStorage so registered users
// appear here automatically.
// ===================================

const API_BASE = 'http://localhost:5000/api';
const token = localStorage.getItem('aquasmart-token');

// ---- AUTH GUARD ----
const adminUser = JSON.parse(localStorage.getItem('aquasmart-user') || '{}');
if (!token || adminUser.role !== 'admin') {
  window.location.href = 'login.html';
}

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

document.getElementById('logoutBtn')?.addEventListener('click', () => {
  localStorage.removeItem('aquasmart-token');
  localStorage.removeItem('aquasmart-user');
  window.location.href = 'login.html';
});

// ---- PAGE NAVIGATION ----
document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', () => {
    const page = item.dataset.page;
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    item.classList.add('active');
    document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
    const pageEl = document.getElementById('page-' + page);
    if (pageEl) pageEl.style.display = 'block';
    if (page === 'farmers') loadFarmersPage();
    if (page === 'consumption') initConsumptionCharts();
    if (page === 'reports') resetReport();
  });
});

// ---- LOAD ----
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) { loader.classList.add('fade-out'); setTimeout(() => loader.style.display = 'none', 500); }
    initAdminOverview();
  }, 1000);
});

// ===================================
// SHARED USER STORE (same key as auth.js)
// ===================================
const USER_STORE_KEY = 'aquasmart-all-users';

function getAllUsers() {
  try { return JSON.parse(localStorage.getItem(USER_STORE_KEY) || '[]'); }
  catch { return []; }
}

function getFarmers() {
  return getAllUsers().filter(u => u.role === 'farmer');
}

// Try to fetch from real API; fall back to localStorage
async function fetchFarmersFromAPI() {
  try {
    const res = await fetch(`${API_BASE}/admin/farmers`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    if (!res.ok) throw new Error('not ok');
    const data = await res.json();
    // Merge API farmers into local store so they persist
    data.farmers.forEach(f => {
      const users = getAllUsers();
      if (!users.find(u => u.email === f.email)) {
        users.push({ ...f, role: 'farmer', status: 'active', registeredAt: f.createdAt || new Date().toISOString() });
        localStorage.setItem(USER_STORE_KEY, JSON.stringify(users));
      }
    });
    return data.farmers;
  } catch {
    return null; // fall back to localStorage
  }
}

// ===================================
// OVERVIEW
// ===================================
function initAdminOverview() {
  updateOverviewStats();
  initAdminUsageChart();
  initEffDistChart();
  renderSystemAlerts();
}

function updateOverviewStats() {
  const farmers = getFarmers();
  const totalFarmersEl = document.getElementById('totalFarmers');
  const activeFarmsEl  = document.getElementById('activeFarms');
  if (totalFarmersEl) totalFarmersEl.textContent = farmers.length;
  if (activeFarmsEl)  activeFarmsEl.textContent  = farmers.filter(f => f.status === 'active').length;
}

let adminChartInst = null;
function initAdminUsageChart() {
  const ctx = document.getElementById('adminUsageChart');
  if (!ctx) return;
  if (adminChartInst) adminChartInst.destroy();
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const tc = isDark ? '#4a7a99' : '#7ab0cc';
  const gc = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
  adminChartInst = new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Today'],
      datasets: [
        { label: 'Total Usage (kL)', data: [9.2,8.8,10.1,9.4,8.6,7.9,8.24], borderColor:'#00d4ff', backgroundColor:'rgba(0,212,255,0.1)', fill:true, tension:0.4, pointRadius:5, pointBackgroundColor:'#00d4ff' },
        { label: 'Optimal Target (kL)', data: [8.5,8.5,8.5,8.5,8.5,8.5,8.5], borderColor:'#00ff88', borderDash:[8,4], tension:0, fill:false, pointRadius:0 }
      ]
    },
    options: {
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ labels:{ color:tc } } },
      scales:{ x:{ grid:{color:gc}, ticks:{color:tc} }, y:{ grid:{color:gc}, ticks:{color:tc} } }
    }
  });
}

let effChartInst = null;
function initEffDistChart() {
  const ctx = document.getElementById('effDistChart');
  if (!ctx) return;
  if (effChartInst) { effChartInst.destroy(); effChartInst = null; }

  const farmers = getFarmers();
  const excellent = farmers.filter(f => (f.efficiency||50) > 85).length || 0;
  const good      = farmers.filter(f => (f.efficiency||50) > 70 && (f.efficiency||50) <= 85).length || 0;
  const fair      = farmers.filter(f => (f.efficiency||50) > 50 && (f.efficiency||50) <= 70).length || 0;
  const poor      = farmers.filter(f => (f.efficiency||50) <= 50).length || 0;

  effChartInst = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['Excellent (>85)', 'Good (70–85)', 'Fair (50–70)', 'Poor (<50)'],
      datasets: [{
        data: [excellent || 1, good || 1, fair || 1, poor || 1],
        backgroundColor: ['rgba(0,255,136,0.8)','rgba(0,212,255,0.8)','rgba(255,179,71,0.8)','rgba(255,107,107,0.8)'],
        borderWidth: 0
      }]
    },
    options: {
      responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ position:'bottom', labels:{ color:'#4a7a99', font:{size:10}, boxWidth:12 } } }
    }
  });
}

function renderSystemAlerts() {
  const farmers = getFarmers();
  const newCount = farmers.filter(f => {
    const reg = new Date(f.registeredAt || Date.now());
    return (Date.now() - reg.getTime()) < 24 * 60 * 60 * 1000;
  }).length;

  const alerts = [];
  if (newCount > 0) {
    alerts.push({ type:'🆕', msg:`${newCount} new farmer(s) registered in the last 24 hours`, time:'Just now', color:'var(--accent-green)' });
  }
  alerts.push(
    { type:'✅', msg:'AI prediction accuracy improved to 94% this week across all farms', time:'22 min ago' },
    { type:'💧', msg:'Region North: Total water usage 18% below weekly average — excellent efficiency', time:'1 hr ago' },
    { type:'🏆', msg:'Farmer earned "Water Champion" badge — first this month!', time:'2 hrs ago' }
  );

  const el = document.getElementById('systemAlerts');
  if (!el) return;
  el.innerHTML = alerts.map(a => `
    <div style="display:flex;align-items:flex-start;gap:0.75rem;padding:0.75rem;border-bottom:1px solid var(--glass-border);">
      <span style="font-size:1.2rem;">${a.type}</span>
      <div style="flex:1;">
        <div style="font-size:0.85rem;color:var(--text-primary);">${a.msg}</div>
        <div style="font-size:0.72rem;color:var(--text-muted);margin-top:2px;">${a.time}</div>
      </div>
    </div>
  `).join('');
}

// ===================================
// FARMERS PAGE
// ===================================
async function loadFarmersPage() {
  // Show loading state
  const tbody = document.getElementById('farmerBody');
  if (tbody) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:var(--text-muted);padding:2rem;">Loading farmers...</td></tr>`;
  }

  // Try API first; fall back to localStorage
  const apiFarmers = await fetchFarmersFromAPI();
  renderFarmers('', apiFarmers);
  updateOverviewStats();
}

function renderFarmers(filter = '', overrideFarmers = null) {
  const tbody = document.getElementById('farmerBody');
  if (!tbody) return;

  // Use passed list or read fresh from store
  let farmers = overrideFarmers || getFarmers();

  if (filter) {
    const q = filter.toLowerCase();
    farmers = farmers.filter(f =>
      (f.name||'').toLowerCase().includes(q) ||
      (f.email||'').toLowerCase().includes(q)
    );
  }

  if (farmers.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center;padding:3rem;color:var(--text-muted);">
          <div style="font-size:2rem;margin-bottom:0.5rem;">👨‍🌾</div>
          <div>No farmers registered yet.</div>
          <div style="font-size:0.8rem;margin-top:0.3rem;">When someone registers as a Farmer, they'll appear here.</div>
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = farmers.map((f, idx) => {
    const eff = f.efficiency || f.efficiencyScore || Math.floor(50 + Math.random() * 40);
    const effColor = eff > 80 ? 'var(--accent-green)' : eff > 60 ? 'var(--accent-warn)' : 'var(--accent-danger)';
    const badge = getBadge(eff);
    const regDate = f.registeredAt ? new Date(f.registeredAt).toLocaleDateString('en-IN') : 'N/A';
    const isNew = f.registeredAt && (Date.now() - new Date(f.registeredAt).getTime()) < 24 * 60 * 60 * 1000;

    return `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:0.6rem;">
            <div style="width:32px;height:32px;background:var(--gradient-main);border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:0.8rem;color:#000;flex-shrink:0;">
              ${(f.name||'?')[0].toUpperCase()}
            </div>
            <div>
              <div style="font-weight:700;font-size:0.85rem;">${f.name || 'Unknown'}
                ${isNew ? '<span style="font-size:0.65rem;background:rgba(0,255,136,0.15);color:var(--accent-green);border:1px solid rgba(0,255,136,0.3);padding:0.1rem 0.4rem;border-radius:100px;margin-left:0.4rem;">NEW</span>' : ''}
              </div>
              <div style="font-size:0.7rem;color:var(--text-muted);">ID: ${(f.id||f._id||'demo').toString().slice(-6)}</div>
            </div>
          </div>
        </td>
        <td style="color:var(--text-secondary);font-size:0.82rem;">${f.email || '—'}</td>
        <td style="font-size:0.82rem;">${f.fields || '—'}</td>
        <td style="font-size:0.82rem;">${f.waterToday || f.waterUsed || '0L'}</td>
        <td><span style="color:${effColor};font-weight:700;font-family:var(--font-display);">${eff}%</span></td>
        <td style="font-size:0.75rem;">${badge}</td>
        <td>
          <span class="status-badge ${(f.status||'active') === 'active' ? 'on' : 'off'}">
            ${(f.status||'active').toUpperCase()}
          </span>
        </td>
      </tr>
    `;
  }).join('');
}

function getBadge(score) {
  if (score >= 90) return '🏆 Water Champion';
  if (score >= 78) return '🥇 Eco Warrior';
  if (score >= 65) return '🏅 Water Saver';
  if (score >= 50) return '💧 Water Watcher';
  return '🌱 Seed Saver';
}

function filterFarmers(val) {
  renderFarmers(val);
}

// ---- DELETE FARMER (admin can remove) ----
function deleteFarmer(email) {
  if (!confirm(`Remove farmer ${email} from the system?`)) return;
  const users = getAllUsers().filter(u => u.email !== email);
  localStorage.setItem(USER_STORE_KEY, JSON.stringify(users));
  renderFarmers();
  updateOverviewStats();
}

// ===================================
// CONSUMPTION CHARTS
// ===================================
function initConsumptionCharts() {
  initRegionChart();
  initCropAdminChart();
  initSavingsChart();
}

let regionChartInst = null;
function initRegionChart() {
  const ctx = document.getElementById('regionChart');
  if (!ctx || regionChartInst) return;
  regionChartInst = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['North','South','East','West'],
      datasets: [{ label:'Water Usage (kL)', data:[22,18,15,26], backgroundColor:['rgba(0,212,255,0.7)','rgba(0,255,136,0.7)','rgba(255,179,71,0.7)','rgba(160,120,255,0.7)'], borderRadius:8 }]
    },
    options: { responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{ x:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#4a7a99'}}, y:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#4a7a99'}} } }
  });
}

let cropAdminInst = null;
function initCropAdminChart() {
  const ctx = document.getElementById('cropAdminChart');
  if (!ctx || cropAdminInst) return;
  cropAdminInst = new Chart(ctx, {
    type: 'polarArea',
    data: {
      labels: ['Wheat','Rice','Maize','Cotton','Vegetables'],
      datasets: [{ data:[30,25,20,15,10], backgroundColor:['rgba(0,212,255,0.7)','rgba(0,255,136,0.7)','rgba(255,179,71,0.7)','rgba(255,107,107,0.7)','rgba(160,120,255,0.7)'] }]
    },
    options: { responsive:true, maintainAspectRatio:false, plugins:{legend:{position:'bottom',labels:{color:'#4a7a99',font:{size:10}}}} }
  });
}

let savingsChartInst = null;
function initSavingsChart() {
  const ctx = document.getElementById('savingsChart');
  if (!ctx || savingsChartInst) return;
  savingsChartInst = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
      datasets: [{ label:'Platform Water Saved (kL)', data:[12,15,18,22,19,16,14,17,21,24,20,18], backgroundColor:'rgba(0,255,136,0.6)', borderColor:'#00ff88', borderWidth:1, borderRadius:6 }]
    },
    options: { responsive:true, maintainAspectRatio:false, plugins:{legend:{labels:{color:'#4a7a99'}}}, scales:{ x:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#4a7a99'}}, y:{grid:{color:'rgba(255,255,255,0.05)'},ticks:{color:'#4a7a99'}} } }
  });
}

// ===================================
// REPORTS
// ===================================
function resetReport() {
  const el = document.getElementById('reportContent');
  if (el && el.querySelector('.report-placeholder')) return; // already reset
}

function generateReport() {
  const farmers = getFarmers();
  const active  = farmers.filter(f => f.status === 'active').length;
  const avgEff  = farmers.length > 0
    ? Math.round(farmers.reduce((s, f) => s + (f.efficiency || f.efficiencyScore || 50), 0) / farmers.length)
    : 0;
  const today = new Date().toLocaleDateString('en-IN', { year:'numeric', month:'long', day:'numeric' });

  const reportEl = document.getElementById('reportContent');
  if (!reportEl) return;

  reportEl.innerHTML = `
    <div style="padding:1rem 0;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:2rem;flex-wrap:wrap;gap:1rem;">
        <div>
          <div style="font-family:var(--font-display);font-size:1.4rem;font-weight:800;">💧 AquaSmart Water Efficiency Report</div>
          <div style="font-size:0.82rem;color:var(--text-muted);margin-top:0.3rem;">Generated: ${today}</div>
        </div>
        <div style="font-size:2rem;font-weight:800;font-family:var(--font-display);color:var(--accent-green);">${avgEff}% Avg Efficiency</div>
      </div>

      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:1rem;margin-bottom:2rem;">
        ${[
          ['Registered Farmers', farmers.length, 'Total on platform'],
          ['Active Farmers', active, 'Currently online'],
          ['Avg Efficiency', avgEff + '%', 'Platform average'],
          ['Total Water Saved', '18,560 L', 'This month estimate'],
          ['CO₂ Reduced', '312 kg', 'CO₂ equivalent'],
          ['Badges Awarded', farmers.length * 2, 'Across all farmers'],
        ].map(([label, val, sub]) => `
          <div style="padding:1rem;background:var(--bg-card);border:1px solid var(--glass-border);border-radius:12px;">
            <div style="font-size:0.72rem;color:var(--text-muted);margin-bottom:0.3rem;">${label}</div>
            <div style="font-family:var(--font-display);font-size:1.2rem;font-weight:800;color:var(--accent-blue);">${val}</div>
            <div style="font-size:0.72rem;color:var(--text-muted);margin-top:0.2rem;">${sub}</div>
          </div>
        `).join('')}
      </div>

      <div style="margin-bottom:1.5rem;">
        <div style="font-weight:700;margin-bottom:0.75rem;">👨‍🌾 Registered Farmers Summary</div>
        <table style="width:100%;border-collapse:collapse;">
          <thead>
            <tr>
              ${['Farmer','Email','Efficiency','Badge','Registered'].map(h => `<th style="font-size:0.72rem;font-weight:700;color:var(--text-muted);padding:0.5rem;text-align:left;border-bottom:1px solid var(--glass-border);">${h}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${farmers.map(f => `
              <tr>
                <td style="padding:0.5rem;font-size:0.82rem;">${f.name}</td>
                <td style="padding:0.5rem;font-size:0.82rem;color:var(--text-muted);">${f.email}</td>
                <td style="padding:0.5rem;font-size:0.82rem;color:var(--accent-green);font-weight:700;">${f.efficiency||50}%</td>
                <td style="padding:0.5rem;font-size:0.82rem;">${getBadge(f.efficiency||50)}</td>
                <td style="padding:0.5rem;font-size:0.75rem;color:var(--text-muted);">${f.registeredAt ? new Date(f.registeredAt).toLocaleDateString('en-IN') : 'N/A'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div style="background:rgba(0,255,136,0.08);border:1px solid rgba(0,255,136,0.2);border-radius:12px;padding:1.25rem;">
        <div style="font-weight:700;margin-bottom:0.75rem;color:var(--accent-green);">📌 Recommendations</div>
        <ul style="list-style:none;display:flex;flex-direction:column;gap:0.5rem;">
          <li style="font-size:0.85rem;color:var(--text-secondary);">• Farmers below 60% efficiency should be contacted for training</li>
          <li style="font-size:0.85rem;color:var(--text-secondary);">• Encourage all farmers to use the AI Prediction feature daily</li>
          <li style="font-size:0.85rem;color:var(--text-secondary);">• Rice crop farmers can save 15% more water by switching to drip irrigation</li>
          <li style="font-size:0.85rem;color:var(--text-secondary);">• Platform efficiency is improving month-over-month ✅</li>
        </ul>
      </div>
    </div>
  `;
}
