// ===================================
// AQUASMART — MAIN JS
// Landing page interactions
// ===================================

// ---- THEME TOGGLE ----
const themeToggle = document.getElementById('themeToggle');
const html = document.documentElement;

const savedTheme = localStorage.getItem('aquasmart-theme') || 'dark';
html.setAttribute('data-theme', savedTheme);
if (themeToggle) themeToggle.textContent = savedTheme === 'dark' ? '🌙' : '☀️';

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('aquasmart-theme', next);
    themeToggle.textContent = next === 'dark' ? '🌙' : '☀️';
  });
}

// ---- NAVBAR SCROLL ----
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 50);
});

// ---- COUNTER ANIMATION ----
function animateCounter(el, target, duration = 2000) {
  const start = performance.now();
  const isLarge = target > 9999;
  
  requestAnimationFrame(function tick(now) {
    const elapsed = now - start;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);
    
    el.textContent = isLarge 
      ? current.toLocaleString() 
      : current;
    
    if (progress < 1) requestAnimationFrame(tick);
  });
}

// ---- INTERSECTION OBSERVER FOR COUNTERS ----
const observerOptions = { threshold: 0.5, rootMargin: '0px 0px -50px 0px' };

const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const target = parseInt(el.dataset.target);
      animateCounter(el, target);
      counterObserver.unobserve(el);
    }
  });
}, observerOptions);

document.querySelectorAll('.stat-num, .impact-counter').forEach(el => {
  counterObserver.observe(el);
});

// ---- SOIL HEATMAP GENERATION ----
function generateHeatmap() {
  const grid = document.getElementById('heatmapGrid');
  if (!grid) return;
  
  grid.innerHTML = '';
  for (let i = 0; i < 80; i++) {
    const cell = document.createElement('div');
    cell.className = 'heatmap-cell';
    const moisture = Math.random();
    cell.style.background = moistureColor(moisture);
    cell.title = `Moisture: ${(moisture * 100).toFixed(0)}%`;
    grid.appendChild(cell);
  }
}

function moistureColor(val) {
  if (val < 0.2) return '#ff4444';
  if (val < 0.4) return '#ffb347';
  if (val < 0.6) return '#ffd700';
  if (val < 0.8) return '#00d4ff';
  return '#00ff88';
}

generateHeatmap();

// Refresh heatmap every 3 seconds
setInterval(() => {
  const cells = document.querySelectorAll('.heatmap-cell');
  cells.forEach(cell => {
    if (Math.random() > 0.7) {
      const moisture = Math.random();
      cell.style.background = moistureColor(moisture);
    }
  });
}, 3000);

// ---- SMS SIMULATION ----
const simulateBtn = document.getElementById('simulateSMS');
const smsBubble = document.getElementById('smsBubble');
const smsContent = document.getElementById('smsContent');

const smsMessages = [
  '⚠️ Field A3: Soil moisture at 18%. Irrigation recommended in next 2 hours.',
  '✅ Pump activated in Field B1. Estimated 45 min cycle. Water usage: 230L.',
  '🌧️ Rain forecast 60% tomorrow. Suggest skipping morning irrigation.',
  '🏆 Congratulations! You earned the "Water Saver Gold" badge this week!',
  '📊 Weekly report: 340L saved vs last week. Efficiency score: 89/100.'
];

let smsIdx = 0;

if (simulateBtn) {
  smsBubble.classList.add('visible');
  
  simulateBtn.addEventListener('click', () => {
    smsBubble.classList.remove('visible');
    setTimeout(() => {
      smsIdx = (smsIdx + 1) % smsMessages.length;
      smsContent.textContent = smsMessages[smsIdx];
      smsBubble.classList.add('visible');
    }, 300);
    simulateBtn.textContent = 'Send Another →';
  });
}

// ---- SCROLL REVEAL ----
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -80px 0px' });

document.querySelectorAll('.feature-card, .impact-card, .stat-card').forEach(el => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(20px)';
  el.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
  revealObserver.observe(el);
});

// ---- GAUGE ANIMATION ----
const gaugeProgress = document.querySelector('.gauge-progress');
if (gaugeProgress) {
  let moisture = 72;
  setInterval(() => {
    moisture = Math.max(30, Math.min(95, moisture + (Math.random() - 0.5) * 4));
    const circumference = 2 * Math.PI * 80;
    const offset = circumference - (moisture / 100) * circumference;
    gaugeProgress.style.strokeDashoffset = offset;
    const numEl = document.querySelector('.gauge-num');
    if (numEl) numEl.textContent = Math.round(moisture);
  }, 2000);
}

// ---- PAGE LOAD ----
window.addEventListener('load', () => {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.3s ease';
  setTimeout(() => { document.body.style.opacity = '1'; }, 50);
});
