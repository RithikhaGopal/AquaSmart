// ===================================
// AQUASMART — AUTH JS
// Login / Register logic
// Registered users persist in localStorage
// so Admin dashboard can see them live.
// ===================================

const API_BASE = 'http://localhost:5000/api';

// ---- THEME ----
const themeToggle = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('aquasmart-theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
if (themeToggle) {
  themeToggle.textContent = savedTheme === 'dark' ? '🌙' : '☀️';
  themeToggle.addEventListener('click', () => {
    const curr = document.documentElement.getAttribute('data-theme');
    const next = curr === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('aquasmart-theme', next);
    themeToggle.textContent = next === 'dark' ? '🌙' : '☀️';
  });
}

// ---- HELPERS ----
function showAlert(type, msg) {
  const el = document.getElementById(type + 'Alert');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(() => el.classList.remove('show'), 4000);
}

function setLoading(btn, loading) {
  btn.disabled = loading;
  btn.textContent = loading ? 'Loading...' : btn.dataset.text;
}

// ---- USER STORE (shared localStorage key) ----
// All registered users are stored here so admin can read them.
const USER_STORE_KEY = 'aquasmart-all-users';

function getAllStoredUsers() {
  try {
    return JSON.parse(localStorage.getItem(USER_STORE_KEY) || '[]');
  } catch { return []; }
}

function saveUserToStore(user) {
  const users = getAllStoredUsers();
  // Avoid duplicates by email
  const exists = users.find(u => u.email === user.email);
  if (!exists) {
    users.push(user);
    localStorage.setItem(USER_STORE_KEY, JSON.stringify(users));
  }
}

// Pre-seed default demo users if store is empty
function ensureDemoUsers() {
  const users = getAllStoredUsers();
  if (users.length === 0) {
    const defaults = [
      {
        id: 'demo-farmer-1',
        name: 'John Farmer',
        email: 'farmer@demo.com',
        password: 'password123',
        role: 'farmer',
        registeredAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        fields: 3,
        waterToday: '480L',
        efficiency: 82,
        status: 'active'
      },
      {
        id: 'demo-admin-1',
        name: 'Admin User',
        email: 'admin@demo.com',
        password: 'admin123',
        role: 'admin',
        registeredAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        fields: 0,
        waterToday: '0L',
        efficiency: 100,
        status: 'active'
      }
    ];
    localStorage.setItem(USER_STORE_KEY, JSON.stringify(defaults));
  }
}

ensureDemoUsers();

// ---- LOGIN ----
const loginBtn = document.getElementById('loginBtn');
if (loginBtn) {
  loginBtn.dataset.text = 'Sign In →';
  loginBtn.addEventListener('click', async () => {
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (!email || !password) { showAlert('error', 'Please fill in all fields'); return; }
    setLoading(loginBtn, true);

    // Try real API first
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();

      if (!res.ok) { showAlert('error', data.message || 'Login failed'); setLoading(loginBtn, false); return; }

      localStorage.setItem('aquasmart-token', data.token);
      localStorage.setItem('aquasmart-user', JSON.stringify(data.user));
      // Also save to shared store so admin sees API users too
      saveUserToStore({ ...data.user, registeredAt: new Date().toISOString(), status: 'active' });

      showAlert('success', 'Login successful! Redirecting...');
      setTimeout(() => {
        window.location.href = data.user.role === 'admin' ? 'admin.html' : 'dashboard.html';
      }, 1000);
      return;

    } catch (err) {
      // Server not running — use demo/localStorage mode
    }

    // ---- DEMO / LOCAL LOGIN ----
    const users = getAllStoredUsers();
    const found = users.find(u => u.email === email && u.password === password);

    if (found) {
      const token = 'demo_token_' + Date.now();
      const sessionUser = { id: found.id, name: found.name, email: found.email, role: found.role };
      localStorage.setItem('aquasmart-token', token);
      localStorage.setItem('aquasmart-user', JSON.stringify(sessionUser));
      showAlert('success', 'Login successful! Redirecting...');
      setTimeout(() => {
        window.location.href = found.role === 'admin' ? 'admin.html' : 'dashboard.html';
      }, 1000);
    } else {
      showAlert('error', 'Invalid email or password.');
      setLoading(loginBtn, false);
    }
  });
}

// ---- REGISTER ----
const registerBtn = document.getElementById('registerBtn');
if (registerBtn) {
  registerBtn.dataset.text = 'Create Account →';
  registerBtn.addEventListener('click', async () => {
    const name     = document.getElementById('name').value.trim();
    const email    = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const role     = document.getElementById('role').value;

    if (!name || !email || !password) { showAlert('error', 'Please fill in all fields'); return; }
    if (password.length < 6) { showAlert('error', 'Password must be at least 6 characters'); return; }

    setLoading(registerBtn, true);

    // Check duplicate in local store first
    const existing = getAllStoredUsers().find(u => u.email === email);
    if (existing) {
      showAlert('error', 'This email is already registered. Please login.');
      setLoading(registerBtn, false);
      return;
    }

    // Try real API
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
      });
      const data = await res.json();

      if (!res.ok) { showAlert('error', data.message || 'Registration failed'); setLoading(registerBtn, false); return; }

      // Save to shared store so admin sees this user
      saveUserToStore({
        id: data.user.id,
        name, email, role,
        password, // stored locally for demo login
        registeredAt: new Date().toISOString(),
        fields: 0,
        waterToday: '0L',
        efficiency: 50,
        status: 'active'
      });

      localStorage.setItem('aquasmart-token', data.token);
      localStorage.setItem('aquasmart-user', JSON.stringify(data.user));
      showAlert('success', 'Account created! Redirecting...');
      setTimeout(() => { window.location.href = role === 'admin' ? 'admin.html' : 'dashboard.html'; }, 1000);
      return;

    } catch (err) {
      // Server offline — demo register
    }

    // ---- DEMO REGISTER (no server) ----
    const newUser = {
      id: 'user_' + Date.now(),
      name, email, password, role,
      registeredAt: new Date().toISOString(),
      fields: Math.floor(Math.random() * 3) + 1,
      waterToday: '0L',
      efficiency: 50,
      status: 'active'
    };

    saveUserToStore(newUser);

    const token = 'demo_token_' + Date.now();
    localStorage.setItem('aquasmart-token', token);
    localStorage.setItem('aquasmart-user', JSON.stringify({ id: newUser.id, name, email, role }));

    showAlert('success', 'Account created! Redirecting...');
    setTimeout(() => { window.location.href = role === 'admin' ? 'admin.html' : 'dashboard.html'; }, 1000);
  });
}
