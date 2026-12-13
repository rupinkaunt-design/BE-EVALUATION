import { api } from "./api";
/**
 * ChargeWise — Intelligent EV Charging & Trip Planner
 * Full-stack Client Integration & Telemetry Engine
 */

const CONFIG = {
  STORAGE_AUTH_KEY: 'chargewise_auth',
  STORAGE_GARAGE_KEY: 'chargewise_local_garage',
  STORAGE_TRIPS_KEY: 'chargewise_local_trips',
  STORAGE_SESSIONS_KEY: 'chargewise_local_sessions',
  SAFETY_RESERVE: 15,
  CHARGE_TO: 90,
  AVERAGE_TARIFF: 14.5,
};

// Preset Vehicle Catalog
const VEHICLE_CATALOG = [
  { id: "tata-nexon-max", make: "Tata", model: "Nexon EV Max", batteryKWh: 40.5, rangeKm: 320, efficiency: 7.9, connector: "CCS2" },
  { id: "tata-tiago", make: "Tata", model: "Tiago EV", batteryKWh: 24.0, rangeKm: 210, efficiency: 8.8, connector: "CCS2" },
  { id: "mg-zs-ev", make: "MG", model: "ZS EV", batteryKWh: 50.3, rangeKm: 380, efficiency: 7.6, connector: "CCS2" },
  { id: "hyundai-ioniq5", make: "Hyundai", model: "Ioniq 5", batteryKWh: 72.6, rangeKm: 500, efficiency: 6.9, connector: "CCS2" },
  { id: "mahindra-xuv400", make: "Mahindra", model: "XUV400 EV", batteryKWh: 39.4, rangeKm: 300, efficiency: 7.6, connector: "CCS2" },
  { id: "byd-atto3", make: "BYD", model: "Atto 3", batteryKWh: 60.5, rangeKm: 420, efficiency: 6.9, connector: "CCS2" },
  { id: "bmw-i5", make: "BMW", model: "i5 eDrive40", batteryKWh: 81.5, rangeKm: 500, efficiency: 6.1, connector: "CCS2" },
];

const CATALOG = VEHICLE_CATALOG;

const ROUTES = [
  { id: "delhi-jaipur", from: "Delhi", to: "Jaipur", distanceKm: 280, stops: [{ city: "Neemrana", km: 110 }, { city: "Shahpura", km: 200 }] },
  { id: "delhi-agra", from: "Delhi", to: "Agra", distanceKm: 233, stops: [{ city: "Faridabad", km: 40 }, { city: "Mathura", km: 160 }] },
  { id: "delhi-chandigarh", from: "Delhi", to: "Chandigarh", distanceKm: 245, stops: [{ city: "Panipat", km: 90 }, { city: "Ambala", km: 200 }] },
  { id: "jaipur-agra", from: "Jaipur", to: "Agra", distanceKm: 240, stops: [{ city: "Dausa", km: 60 }, { city: "Bharatpur", km: 190 }] },
  { id: "mumbai-pune", from: "Mumbai", to: "Pune", distanceKm: 150, stops: [{ city: "Khopoli", km: 65 }, { city: "Lonavala", km: 85 }] },
  { id: "mumbai-nashik", from: "Mumbai", to: "Nashik", distanceKm: 165, stops: [{ city: "Kasara", km: 90 }, { city: "Igatpuri", km: 120 }] },
  { id: "mumbai-goa", from: "Mumbai", to: "Goa", distanceKm: 460, stops: [{ city: "Mahad", km: 165 }, { city: "Chiplun", km: 250 }, { city: "Ratnagiri", km: 335 }] },
  { id: "pune-goa", from: "Pune", to: "Goa", distanceKm: 450, stops: [{ city: "Satara", km: 110 }, { city: "Kolhapur", km: 235 }, { city: "Belagavi", km: 320 }] },
  { id: "bengaluru-mysuru", from: "Bengaluru", to: "Mysuru", distanceKm: 145, stops: [{ city: "Ramanagara", km: 50 }, { city: "Mandya", km: 105 }] },
  { id: "bengaluru-chennai", from: "Bengaluru", to: "Chennai", distanceKm: 345, stops: [{ city: "Vellore", km: 200 }, { city: "Kanchipuram", km: 300 }] },
  { id: "bengaluru-goa", from: "Bengaluru", to: "Goa", distanceKm: 560, stops: [{ city: "Hubballi", km: 210 }, { city: "Belagavi", km: 320 }, { city: "Ponda", km: 500 }] },
  { id: "chennai-puducherry", from: "Chennai", to: "Puducherry", distanceKm: 162, stops: [{ city: "Mahabalipuram", km: 58 }, { city: "Marakkanam", km: 105 }] },
  { id: "hyderabad-vijayawada", from: "Hyderabad", to: "Vijayawada", distanceKm: 275, stops: [{ city: "Suryapet", km: 130 }, { city: "Khammam", km: 205 }] },
  { id: "hyderabad-bengaluru", from: "Hyderabad", to: "Bengaluru", distanceKm: 575, stops: [{ city: "Kurnool", km: 215 }, { city: "Anantapur", km: 320 }, { city: "Chikkaballapur", km: 495 }] },
  { id: "vijayawada-chennai", from: "Vijayawada", to: "Chennai", distanceKm: 445, stops: [{ city: "Ongole", km: 165 }, { city: "Nellore", km: 260 }, { city: "Tirupati", km: 350 }] },
];

const CURATED_LOCATIONS = [
  { id: "delhi", name: "Delhi", displayName: "Delhi, National Capital Territory, India", lat: 28.6139, lng: 77.2090, type: "city" },
  { id: "delhi-airport", name: "Indira Gandhi International Airport (DEL)", displayName: "New Delhi, Delhi 110037, India", lat: 28.5562, lng: 77.1000, type: "airport" },
  { id: "connaught-place", name: "Connaught Place", displayName: "Connaught Place, New Delhi, Delhi 110001, India", lat: 28.6315, lng: 77.2167, type: "landmark" },
  { id: "gurgaon", name: "Gurugram (Gurgaon)", displayName: "Gurugram, Haryana, India", lat: 28.4595, lng: 77.0266, type: "city" },
  { id: "noida", name: "Noida", displayName: "Noida, Uttar Pradesh, India", lat: 28.5355, lng: 77.3910, type: "city" },
  { id: "jaipur", name: "Jaipur", displayName: "Jaipur, Rajasthan, India", lat: 26.9124, lng: 75.7873, type: "city" },
  { id: "sri-ganganagar", name: "Sri Ganganagar", displayName: "Sri Ganganagar, Rajasthan, India", lat: 29.9038, lng: 73.8772, type: "city" },
  { id: "ganganagar", name: "Ganganagar", displayName: "Sri Ganganagar, Rajasthan, India", lat: 29.9038, lng: 73.8772, type: "city" },
  { id: "jodhpur", name: "Jodhpur", displayName: "Jodhpur, Rajasthan, India", lat: 26.2389, lng: 73.0243, type: "city" },
  { id: "bikaner", name: "Bikaner", displayName: "Bikaner, Rajasthan, India", lat: 28.0229, lng: 73.3119, type: "city" },
  { id: "udaipur", name: "Udaipur", displayName: "Udaipur, Rajasthan, India", lat: 24.5854, lng: 73.7125, type: "city" },
  { id: "ajmer", name: "Ajmer", displayName: "Ajmer, Rajasthan, India", lat: 26.4499, lng: 74.6399, type: "city" },
  { id: "kota", name: "Kota", displayName: "Kota, Rajasthan, India", lat: 25.2138, lng: 75.8648, type: "city" },
  { id: "agra", name: "Agra", displayName: "Agra, Uttar Pradesh, India", lat: 27.1767, lng: 78.0081, type: "city" },
  { id: "chandigarh", name: "Chandigarh", displayName: "Chandigarh, India", lat: 30.7333, lng: 76.7794, type: "city" },
  { id: "mumbai", name: "Mumbai", displayName: "Mumbai, Maharashtra, India", lat: 19.0760, lng: 72.8777, type: "city" },
  { id: "mumbai-airport", name: "Chhatrapati Shivaji Maharaj Airport (BOM)", displayName: "Mumbai, Maharashtra 400099, India", lat: 19.0896, lng: 72.8656, type: "airport" },
  { id: "bandra-kurla", name: "Bandra Kurla Complex (BKC)", displayName: "Bandra Kurla Complex, Mumbai, Maharashtra 400051, India", lat: 19.0657, lng: 72.8687, type: "commercial" },
  { id: "pune", name: "Pune", displayName: "Pune, Maharashtra, India", lat: 18.5204, lng: 73.8567, type: "city" },
  { id: "hinjewadi", name: "Hinjewadi Tech Park, Pune", displayName: "Hinjewadi, Pune, Maharashtra 411057, India", lat: 18.5913, lng: 73.7389, type: "tech_park" },
  { id: "bengaluru", name: "Bengaluru", displayName: "Bengaluru, Karnataka, India", lat: 12.9716, lng: 77.5946, type: "city" },
  { id: "bengaluru-airport", name: "Kempegowda International Airport (BLR)", displayName: "Devanahalli, Bengaluru, Karnataka 560300, India", lat: 13.1986, lng: 77.7066, type: "airport" },
  { id: "whitefield", name: "Whitefield, Bengaluru", displayName: "Whitefield, Bengaluru, Karnataka, India", lat: 12.9698, lng: 77.7499, type: "suburb" },
  { id: "electronic-city", name: "Electronic City, Bengaluru", displayName: "Electronic City, Bengaluru, Karnataka 560100, India", lat: 12.8399, lng: 77.6770, type: "tech_park" },
  { id: "mysuru", name: "Mysuru", displayName: "Mysuru, Karnataka, India", lat: 12.2958, lng: 76.6394, type: "city" },
  { id: "hyderabad", name: "Hyderabad", displayName: "Hyderabad, Telangana, India", lat: 17.3850, lng: 78.4867, type: "city" },
  { id: "hitec-city", name: "HITEC City, Hyderabad", displayName: "HITEC City, Madhapur, Hyderabad, Telangana 500081, India", lat: 17.4435, lng: 78.3772, type: "tech_park" },
  { id: "hyderabad-airport", name: "Rajiv Gandhi International Airport (HYD)", displayName: "Shamshabad, Hyderabad, Telangana 500409, India", lat: 17.2403, lng: 78.4294, type: "airport" },
  { id: "chennai", name: "Chennai", displayName: "Chennai, Tamil Nadu, India", lat: 13.0827, lng: 80.2707, type: "city" },
  { id: "goa", name: "Goa (Panaji)", displayName: "Panaji, Goa, India", lat: 15.4909, lng: 73.8278, type: "city" },
  { id: "vijayawada", name: "Vijayawada", displayName: "Vijayawada, Andhra Pradesh, India", lat: 16.5062, lng: 80.6480, type: "city" },
  { id: "puducherry", name: "Puducherry", displayName: "Puducherry, India", lat: 11.9416, lng: 79.8083, type: "city" },
  { id: "ahmedabad", name: "Ahmedabad", displayName: "Ahmedabad, Gujarat, India", lat: 23.0225, lng: 72.5714, type: "city" },
  { id: "kolkata", name: "Kolkata", displayName: "Kolkata, West Bengal, India", lat: 22.5726, lng: 88.3639, type: "city" },
];

function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

// App State
let isBackendOnline = false;
let currentUser = null; // { _id, name, email, token } or guest
let garage = [];
let trips = [];
try { trips = JSON.parse(localStorage.getItem(CONFIG.STORAGE_TRIPS_KEY) || "[]"); } catch {}
let chargers = [];
let chargingHistory = [];
let editingVehicleId = null;
let currentStatusFilter = 'all';
let currentNetworkFilter = 'all';
let telemetryTimer = null;
let telemetryInProgress = false;
let stationLoadError = "";

// DOM Elements
const pages = document.querySelectorAll(".page");
const navButtons = document.querySelectorAll("[data-nav]");
const header = document.querySelector(".topbar");
const authForm = document.getElementById("auth-form");
const authNameField = document.getElementById("auth-name-field");
const authError = document.getElementById("auth-error");
const authSubmit = document.getElementById("auth-submit");
const authSwitch = document.getElementById("auth-switch");
const tabSignin = document.getElementById("tab-signin");
const tabSignup = document.getElementById("tab-signup");


const planVehicleSel = document.getElementById("plan-vehicle");
const planOriginInput = document.getElementById("plan-origin-input");
const planDestInput = document.getElementById("plan-dest-input");
const originDropdown = document.getElementById("origin-dropdown");
const destDropdown = document.getElementById("dest-dropdown");
const originSuggestions = document.getElementById("origin-suggestions");
const destSuggestions = document.getElementById("dest-suggestions");
const originClearBtn = document.getElementById("origin-clear-btn");
const destClearBtn = document.getElementById("dest-clear-btn");
const swapRouteBtn = document.getElementById("btn-swap-route");
const myLocationBtn = document.getElementById("btn-use-my-location");

// Backward-compatibility shim
const planOriginSel = {
  get value() { return planOriginInput ? planOriginInput.value : "Delhi"; },
  set value(v) { if (planOriginInput) planOriginInput.value = v; }
};
const planDestSel = {
  get value() { return planDestInput ? planDestInput.value : "Jaipur"; },
  set value(v) { if (planDestInput) planDestInput.value = v; }
};
const startChargeInput = document.getElementById("plan-start-charge");
const startChargeValue = document.getElementById("plan-start-charge-value");
const toastContainer = document.getElementById("toast-container");
const serverStatusPill = document.getElementById("server-status-pill");
const serverStatusText = document.getElementById("server-status-text");
const sessionModal = document.getElementById("session-modal");

let authMode = "signin";

/* ==========================================================================
   TOAST & FEEDBACK UTILITIES
   ========================================================================== */
function showToast(message, type = "ok") {
  if (!toastContainer) return;
  const toast = document.createElement("div");
  toast.className = `toast ${type === "warn" ? "toast--warn" : type === "error" ? "toast--error" : ""}`;
  const icon = type === "error" ? "⚠️" : type === "warn" ? "⚡" : "✓";
  toast.innerHTML = `<span>${icon}</span> <span>${escapeHtml(message)}</span>`;
  toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

function updateServerStatusIndicator(online) {
  isBackendOnline = online;
  if (!serverStatusPill || !serverStatusText) return;
  if (online) {
    serverStatusPill.className = "server-status-pill is-online";
    serverStatusText.textContent = "Online";
    serverStatusPill.title = "Connected to backend server";
  } else {
    serverStatusPill.className = "server-status-pill is-offline";
    serverStatusText.textContent = "Offline";
    serverStatusPill.title = "Backend unavailable. Route planning and station discovery require the API.";
  }
}

/* ==========================================================================
   API CLIENT LAYER (FETCH WITH AUTH HEADERS)
   ========================================================================== */
async function apiRequest(endpoint, method = 'GET', body = null, options = {}) {
  try {
    const response = await api.request({
      url: endpoint,
      method,
      data: body ?? undefined,
      signal: options.signal,
    });
    return response.data;
  } catch (err) {
    throw new Error(err.response?.data?.message || err.message);
  }
}

async function checkBackendHealth() {
  try {
    const res = await api.get("/health", { timeout: 3000 });
    if (res.status === 200) {
      updateServerStatusIndicator(true);
      return true;
    }
  } catch (e) {
    // backend offline
  }
  updateServerStatusIndicator(false);
  return false;
}

/* ==========================================================================
   PAGE NAVIGATION
   ========================================================================== */
function goTo(pageName, fromRouter = false) {
  if (!fromRouter) window.dispatchEvent(new CustomEvent("cw:navigate", {detail:pageName}));
  window.dispatchEvent(new CustomEvent("cw:session", {detail:currentUser}));
  pages.forEach(p => p.hidden = p.dataset.page !== pageName);
  navButtons.forEach(btn => btn.classList.toggle("is-active", btn.dataset.nav === pageName));
  window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });

  if (pageName === "vehicles") loadAndRenderVehicles();
  if (pageName === "history") loadAndRenderHistory();
  if (pageName === "dashboard") loadAndRenderDashboard();
  if (pageName === "plan") populatePlanForm();
  if (pageName === "home") renderHomeStats();
  setTelemetryPolling(pageName === "history");
}

navButtons.forEach(btn => btn.addEventListener("click", () => goTo(btn.dataset.nav)));

/* ==========================================================================
   AUTHENTICATION LOGIC (JWT + PERSISTENCE)
   ========================================================================== */
function setAuthMode(mode) {
  authMode = mode;
  tabSignin.classList.toggle("is-active", mode === "signin");
  tabSignup.classList.toggle("is-active", mode === "signup");
  authNameField.hidden = mode !== "signup";
  document.getElementById("auth-password").autocomplete = mode === "signin" ? "current-password" : "new-password";
  authSubmit.textContent = mode === "signin" ? "Sign in" : "Create account";
  authSwitch.innerHTML = mode === "signin"
    ? `New to ChargeWise? <button type="button" class="link-btn" id="auth-switch-btn">Create an account</button>`
    : `Already have an account? <button type="button" class="link-btn" id="auth-switch-btn">Sign in</button>`;
  document.getElementById("auth-switch-btn").addEventListener("click", () => setAuthMode(mode === "signin" ? "signup" : "signin"));
  authError.hidden = true;
}

tabSignin.addEventListener("click", () => setAuthMode("signin"));
tabSignup.addEventListener("click", () => setAuthMode("signup"));
document.getElementById("auth-switch-btn").addEventListener("click", () => setAuthMode("signup"));

function resetAuthForm() {
  if (authForm && typeof authForm.reset === "function") {
    authForm.reset();
  }
  const emailInput = document.getElementById("auth-email");
  const passwordInput = document.getElementById("auth-password");
  const nameInput = document.getElementById("auth-name");
  if (emailInput) emailInput.value = "";
  if (passwordInput) passwordInput.value = "";
  if (nameInput) nameInput.value = "";
  if (authError) {
    authError.textContent = "";
    authError.hidden = true;
  }
  if (authSubmit) {
    authSubmit.disabled = false;
    authSubmit.textContent = authMode === "signin" ? "Sign in" : "Create account";
  }
}

async function showAppShell(user) {
  currentUser = user;
  if (user.token) {
    trips = [];
    chargingHistory = [];
    localStorage.removeItem(CONFIG.STORAGE_TRIPS_KEY);
  }
  header.hidden = false;
  const userChip = document.getElementById("user-chip");
  if (userChip) userChip.hidden = false;
  const userChipName = document.getElementById("user-chip-name");
  if (userChipName) userChipName.textContent = user.name;
  const userChipAvatar = document.getElementById("user-chip-avatar");
  if (userChipAvatar) userChipAvatar.textContent = user.name.trim().charAt(0) || "?";

  if (user.token) {
    localStorage.setItem(CONFIG.STORAGE_AUTH_KEY, JSON.stringify(user));
    localStorage.removeItem("chargewise_token");
  } else {
    localStorage.removeItem(CONFIG.STORAGE_AUTH_KEY);
    localStorage.removeItem("chargewise_token");
  }
  goTo("home");
  populatePlanForm();
  await loadCatalogue();
  await loadAndRenderVehicles();
  await loadStations();
  renderChargerGrid();
  populatePlanForm();
}

if (authForm) {
  authForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (authSubmit && !authSubmit.disabled) {
      authSubmit.click();
    }
  });
}

authSubmit.addEventListener("click", async (event) => {
  event.preventDefault();
  if (!authForm.reportValidity()) return;
  const email = document.getElementById("auth-email").value.trim();
  const password = document.getElementById("auth-password").value;
  const name = document.getElementById("auth-name").value.trim();

  if (!email || !password) {
    authError.textContent = "Enter an email and password to continue.";
    authError.hidden = false;
    return;
  }

  if (authMode === "signup" && !name) {
    authError.textContent = "Enter your name to create an account.";
    authError.hidden = false;
    return;
  }

  authSubmit.disabled = true;
  authSubmit.textContent = "Processing...";
  authError.hidden = true;

  try {
    if (!isBackendOnline) {
      throw new Error("ChargeWise can't reach the server. Please try again when it's online, or continue as guest.");
    }
    if (authMode === "signup") {
      const res = await apiRequest('/auth/register', 'POST', { name, email, password });
      await showAppShell({ ...res.data, isGuest: false });
      showToast(`Welcome to ChargeWise, ${res.data.name}!`);
    } else {
      const res = await apiRequest('/auth/login', 'POST', { email, password });
      await showAppShell({ ...res.data, isGuest: false });
      showToast(`Welcome back, ${res.data.name}!`);
    }
  } catch (err) {
    authError.textContent = err.message || "Authentication failed. Please verify credentials.";
    authError.hidden = false;
  } finally {
    authSubmit.disabled = false;
    authSubmit.textContent = authMode === "signin" ? "Sign in" : "Create account";
  }
});

["auth-email", "auth-password", "auth-name"].forEach(id => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener("keydown", e => {
      if (e.key === "Enter") authSubmit.click();
    });
  }
});

const authGuestBtn = document.getElementById("auth-guest-btn");
if (authGuestBtn) {
  authGuestBtn.addEventListener("click", async () => {
    await showAppShell({ name: "Guest Driver", email: "guest@chargewise.local", isGuest: true });
    showToast("Exploring ChargeWise as Guest");
  });
}

const signoutBtn = document.getElementById("signout-btn");
if (signoutBtn) {
  signoutBtn.addEventListener("click", () => {
    localStorage.removeItem(CONFIG.STORAGE_AUTH_KEY);
    localStorage.removeItem("chargewise_token");
    localStorage.removeItem(CONFIG.STORAGE_TRIPS_KEY);
    currentUser = null;
    garage = [];
    trips = [];
    chargingHistory = [];
    const vList = document.getElementById("vehicle-list");
    if (vList) vList.innerHTML = "";
    header.hidden = true;
    const userChip = document.getElementById("user-chip");
    if (userChip) userChip.hidden = true;
    goTo("signedout");
  });
}

window.addEventListener("cw:auth-expired", () => {
  currentUser = null;
  garage = [];
  trips = [];
  chargingHistory = [];
  header.hidden = true;
  goTo("auth");
});

const signinAgainBtn = document.getElementById("signin-again-btn");
if (signinAgainBtn) {
  signinAgainBtn.addEventListener("click", () => {
    resetAuthForm();
    setAuthMode("signin");
    goTo("auth");
  });
}

const signedoutGuestBtn = document.getElementById("signedout-guest-btn");
if (signedoutGuestBtn) {
  signedoutGuestBtn.addEventListener("click", async () => {
    await showAppShell({ name: "Guest Driver", email: "guest@chargewise.local", isGuest: true });
    showToast("Exploring ChargeWise as Guest");
  });
}

/* ==========================================================================
   VEHICLES MANAGEMENT (GARAGE)
   ========================================================================== */
function vehicleSpec(modelId) {
  return VEHICLE_CATALOG.find(v => v.id === modelId);
}
function savedSpec(v) { return v.batteryKWh && v.rangeKm && v.efficiency ? v : vehicleSpec(v.modelId); }
async function loadCatalogue() {
  if (isBackendOnline) try {
    const res = await apiRequest('/vehicles/catalog');
    if (Array.isArray(res.data) && res.data.length) VEHICLE_CATALOG.splice(0, VEHICLE_CATALOG.length, ...res.data);
  } catch(e) { console.warn('Using offline catalogue',e); }
  window.dispatchEvent(new CustomEvent("cw:catalog",{detail:[...VEHICLE_CATALOG]}));
}

function openVehicleForm(existing) {
  window.dispatchEvent(new CustomEvent("cw:vehicle-open", {detail:{vehicle:existing,models:[...VEHICLE_CATALOG]}}));
}
document.getElementById("add-vehicle-btn").addEventListener("click", () => openVehicleForm(null));
export async function saveGarageVehicle(id, payload) {
  if (currentUser?.token) {
    await apiRequest(id ? `/vehicles/${id}` : '/vehicles', id ? 'PUT' : 'POST', payload);
  } else {
    if (id) {const v=garage.find(x=>(x._id||x.id)===id);if(v) Object.assign(v,payload);}
    else garage.push({id:'v-'+Date.now(),...payload});
    localStorage.setItem(CONFIG.STORAGE_GARAGE_KEY,JSON.stringify(garage));
  }
  showToast(id?'Vehicle updated successfully':'Vehicle added to your garage');
  await loadAndRenderVehicles();
}

async function loadAndRenderVehicles() {
  try {
    if (currentUser?.token) {
      const res = await apiRequest('/vehicles');
      garage = res.data;
    } else {
      const stored = localStorage.getItem(CONFIG.STORAGE_GARAGE_KEY);
      garage = stored ? JSON.parse(stored) : [];
    }
  } catch (e) {
    garage = [];
    showToast(`Could not load your saved vehicles: ${e.message}`, "error");
  }
  renderVehiclesList();
  renderHomeStats();
  populatePlanForm();
}

function renderVehiclesList() {
  const list = document.getElementById("vehicle-list");
  list.innerHTML = "";
  if (garage.length === 0) {
    list.innerHTML = `<div class="panel empty-garage"><h3>Your garage is empty.</h3><p>Add a vehicle to start planning trips.</p></div>`;
    return;
  }

  garage.forEach((v, i) => {
    const spec = savedSpec(v);
    if (!spec) return;
    const id = v._id || v.id;
    const card = document.createElement("article");
    card.className = "vehicle-card";
    card.innerHTML = `
      <div class="vehicle-card__head">
        <h3>${escapeHtml(v.nickname)}</h3>
        ${v.isDefault ? '<span class="badge">Default</span>' : ""}
      </div>
      <p class="vehicle-card__sub">${escapeHtml(spec.make)} ${escapeHtml(spec.model)}</p>
      <div class="vehicle-card__specs">
        <div class="spec"><span>Connector</span><strong>${escapeHtml(spec.connector)}</strong></div>
        <div class="spec"><span>Battery</span><strong>${spec.batteryKWh.toFixed(1)} kWh</strong></div>
        <div class="spec"><span>Range</span><strong>${spec.rangeKm} km</strong></div>
        <div class="spec"><span>Network</span><strong style="font-family:var(--font-body);font-size:0.85rem;">${escapeHtml(v.network || "Any")}</strong></div>
      </div>
      <div class="vehicle-card__actions">
        <button class="btn btn--outline btn--sm" data-edit="${id}">Edit</button>
        ${v.isDefault ? "" : `<button class="btn btn--outline btn--sm" data-default="${id}">Set as default</button>`}
        <button class="btn btn--danger btn--sm" data-delete="${id}">Delete</button>
      </div>
    `;
    list.appendChild(card);
  });

  list.querySelectorAll("[data-edit]").forEach(btn =>
    btn.addEventListener("click", () => openVehicleForm(garage.find(v => (v._id || v.id) === btn.dataset.edit)))
  );

  list.querySelectorAll("[data-default]").forEach(btn =>
    btn.addEventListener("click", async () => {
      const id = btn.dataset.default;
      try {
        if (currentUser?.token) {
          await apiRequest(`/vehicles/${id}`, 'PUT', { isDefault: true });
        } else {
          garage = garage.map((vehicle) => ({
            ...vehicle,
            isDefault: (vehicle._id || vehicle.id) === id,
          }));
          localStorage.setItem(CONFIG.STORAGE_GARAGE_KEY, JSON.stringify(garage));
        }
        await loadAndRenderVehicles();
        showToast("Default vehicle updated");
      } catch (err) {
        showToast(`Could not update default vehicle: ${err.message}`, "error");
      }
    })
  );

  list.querySelectorAll("[data-delete]").forEach(btn =>
    btn.addEventListener("click", async () => {
      if (!confirm("Remove this vehicle from your garage?")) return;
      const id = btn.dataset.delete;
      try {
        if (currentUser?.token) {
          await apiRequest(`/vehicles/${id}`, 'DELETE');
        } else {
          garage = garage.filter(v => (v._id || v.id) !== id);
          localStorage.setItem(CONFIG.STORAGE_GARAGE_KEY, JSON.stringify(garage));
        }
        showToast("Vehicle deleted");
        await loadAndRenderVehicles();
      } catch (err) {
        alert("Failed to delete vehicle: " + err.message);
      }
    })
  );
}

/* ==========================================================================
   TRIP PLANNER & SIMULATION ENGINE
   ========================================================================== */
startChargeInput.addEventListener("input", () => {
  startChargeValue.textContent = `${startChargeInput.value}%`;
});

function routeCities() {
  const set = new Set();
  ROUTES.forEach(r => {
    set.add(r.from);
    set.add(r.to);
  });
  return [...set].sort();
}

let selectedOrigin = { name: "Delhi", displayName: "Delhi, National Capital Territory, India", lat: 28.6139, lng: 77.2090, type: "city" };
let selectedDestination = { name: "Jaipur", displayName: "Jaipur, Rajasthan, India", lat: 26.9124, lng: 75.7873, type: "city" };
let isRouteAutocompleteInitialized = false;

function populatePlanForm() {
  if (!planVehicleSel) return;
  planVehicleSel.innerHTML = "";

  if (!garage || garage.length === 0) {
    // Populate catalog options so user can simulate immediately
    VEHICLE_CATALOG.forEach((cat, idx) => {
      const opt = document.createElement("option");
      opt.value = "cat-" + cat.id;
      opt.textContent = `${cat.make} ${cat.model} · ${cat.rangeKm} km (Catalog Demo)`;
      if (idx === 0) opt.selected = true;
      planVehicleSel.appendChild(opt);
    });
    const hintEl = document.getElementById("plan-hint");
    if (hintEl) hintEl.textContent = "Using catalog vehicle specs. Add custom vehicles on the Vehicles page anytime.";
  } else {
    const garageGroup = document.createElement("optgroup");
    garageGroup.label = "Your Saved Garage";
    garage.forEach((v, idx) => {
      const spec = savedSpec(v);
      if (!spec) return;
      const opt = document.createElement("option");
      opt.value = v._id || v.id;
      opt.textContent = `${v.nickname} — ${spec.make} ${spec.model} (${spec.rangeKm} km)`;
      if (idx === 0) opt.selected = true;
      garageGroup.appendChild(opt);
    });
    planVehicleSel.appendChild(garageGroup);

    const catalogGroup = document.createElement("optgroup");
    catalogGroup.label = "Other Catalog Models";
    VEHICLE_CATALOG.forEach(cat => {
      const opt = document.createElement("option");
      opt.value = "cat-" + cat.id;
      opt.textContent = `${cat.make} ${cat.model} · ${cat.rangeKm} km`;
      catalogGroup.appendChild(opt);
    });
    planVehicleSel.appendChild(catalogGroup);

    const hintEl = document.getElementById("plan-hint");
    if (hintEl) hintEl.textContent = "Range calculation runs with live route distance & 15% safety buffer.";
  }

  // Ensure default inputs are present if empty
  if (planOriginInput && !planOriginInput.value) {
    planOriginInput.value = "Delhi";
  }
  if (planDestInput && !planDestInput.value) {
    planDestInput.value = "Jaipur";
  }

  initPlanRouteListeners();
}

function setupLocationAutocomplete(inputEl, dropdownEl, listEl, clearBtnEl, isOrigin) {
  let debounceTimer = null;
  let activeController = null;
  let activeQuery = "";
  let activeIndex = -1;
  let currentResults = [];

  function updateClearBtn() {
    if (clearBtnEl) {
      clearBtnEl.style.display = inputEl.value.trim() ? "flex" : "none";
    }
  }

  function renderList(results, headerText = "", emptyMessage = "") {
    currentResults = results;
    activeIndex = -1;
    listEl.innerHTML = "";

    if (!results || results.length === 0) {
      listEl.innerHTML = `<div class="autocomplete-empty">${escapeHtml(emptyMessage || "No matching places found. Try a nearby town or a more specific name.")}</div>`;
      dropdownEl.hidden = false;
      inputEl.setAttribute("aria-expanded", "true");
      return;
    }

    if (headerText) {
      const header = document.createElement("div");
      header.className = "autocomplete-header";
      header.textContent = headerText;
      listEl.appendChild(header);
    }

    results.forEach((item, index) => {
      const div = document.createElement("div");
      div.className = "autocomplete-item";
      div.setAttribute("role", "option");
      div.dataset.index = index;

      let icon = "📍";
      const type = (item.type || "").toLowerCase();
      if (type.includes("airport")) icon = "✈️";
      else if (type.includes("city") || type.includes("administrative")) icon = "🏙️";
      else if (type.includes("park") || type.includes("commercial") || type.includes("landmark") || type.includes("suburb")) icon = "🏢";
      else if (type.includes("station") || type.includes("train")) icon = "🚆";

      div.innerHTML = `
        <span class="autocomplete-icon">${icon}</span>
        <div class="autocomplete-info">
          <div class="autocomplete-title">${escapeHtml(item.name)}</div>
          <div class="autocomplete-subtitle">${escapeHtml(item.displayName || item.name)}</div>
        </div>
        <span class="autocomplete-badge">${escapeHtml(item.type || "place")}</span>
      `;

      div.addEventListener("mousedown", (e) => {
        e.preventDefault(); // Prevent input blur before click
        selectItem(item);
      });

      listEl.appendChild(div);
    });

    dropdownEl.hidden = false;
    inputEl.setAttribute("aria-expanded", "true");
  }

  function selectItem(item) {
    inputEl.value = item.name;
    if (isOrigin) {
      selectedOrigin = item;
    } else {
      selectedDestination = item;
    }
    closeDropdown();
    updateClearBtn();
  }

  function closeDropdown() {
    dropdownEl.hidden = true;
    inputEl.setAttribute("aria-expanded", "false");
    activeIndex = -1;
  }

  async function performSearch(query) {
    const q = query.trim();
    if (q.length < 2) {
      renderList(CURATED_LOCATIONS.slice(0, 7), "Popular destinations");
      return;
    }
    if (activeController && activeQuery === q) return;

    activeController?.abort();
    activeController = new AbortController();
    activeQuery = q;
    const controller = activeController;
    listEl.innerHTML = `<div class="autocomplete-loading">Searching places across India...</div>`;
    dropdownEl.hidden = false;
    try {
      const res = await apiRequest(
        `/locations/search?q=${encodeURIComponent(q)}&limit=6`,
        'GET',
        null,
        { signal: controller.signal },
      );
      if (controller.signal.aborted) return;
      renderList(res?.data || [], "Search results");
    } catch (err) {
      if (controller.signal.aborted) return;
      renderList([], "", `Location search failed: ${err.message}`);
    } finally {
      if (activeController === controller) activeController = null;
    }
  }

  inputEl.addEventListener("input", () => {
    activeController?.abort();
    activeController = null;
    activeQuery = "";
    updateClearBtn();
    if (isOrigin) {
      selectedOrigin = { name: inputEl.value.trim() };
    } else {
      selectedDestination = { name: inputEl.value.trim() };
    }

    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      performSearch(inputEl.value);
    }, 220);
  });

  inputEl.addEventListener("focus", () => {
    updateClearBtn();
    if (inputEl.value.trim().length >= 2) {
      performSearch(inputEl.value);
    } else {
      renderList(CURATED_LOCATIONS.slice(0, 7), "Popular destinations");
    }
  });

  inputEl.addEventListener("blur", () => {
    setTimeout(closeDropdown, 200);
  });

  inputEl.addEventListener("keydown", (e) => {
    const items = listEl.querySelectorAll(".autocomplete-item");
    if (dropdownEl.hidden || items.length === 0) {
      if (e.key === "Enter") {
        e.preventDefault();
        document.getElementById("plan-submit").click();
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % items.length;
      highlightActive(items);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + items.length) % items.length;
      highlightActive(items);
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex >= 0 && currentResults[activeIndex]) {
        selectItem(currentResults[activeIndex]);
      } else {
        closeDropdown();
      }
    } else if (e.key === "Escape") {
      closeDropdown();
    }
  });

  function highlightActive(items) {
    items.forEach((item, idx) => {
      item.classList.toggle("is-selected", idx === activeIndex);
      if (idx === activeIndex) {
        item.scrollIntoView({ block: "nearest" });
      }
    });
  }

  if (clearBtnEl) {
    clearBtnEl.addEventListener("click", () => {
      activeController?.abort();
      activeController = null;
      activeQuery = "";
      inputEl.value = "";
      if (isOrigin) {
        selectedOrigin = { name: "" };
      } else {
        selectedDestination = { name: "" };
      }
      updateClearBtn();
      inputEl.focus();
      renderList(CURATED_LOCATIONS.slice(0, 7), "Popular destinations");
    });
  }

  updateClearBtn();
}

function initPlanRouteListeners() {
  if (isRouteAutocompleteInitialized) return;
  if (!planOriginInput || !planDestInput) return;
  isRouteAutocompleteInitialized = true;

  // Setup Autocomplete for Origin
  setupLocationAutocomplete(
    planOriginInput,
    originDropdown,
    originSuggestions,
    originClearBtn,
    true
  );

  // Setup Autocomplete for Destination
  setupLocationAutocomplete(
    planDestInput,
    destDropdown,
    destSuggestions,
    destClearBtn,
    false
  );

  // Swap Route Button (⇄)
  if (swapRouteBtn) {
    swapRouteBtn.addEventListener("click", () => {
      swapRouteBtn.classList.add("is-spinning");
      setTimeout(() => swapRouteBtn.classList.remove("is-spinning"), 320);

      const oldOriginVal = planOriginInput.value;
      const oldDestVal = planDestInput.value;
      const oldOriginObj = selectedOrigin;
      const oldDestObj = selectedDestination;

      planOriginInput.value = oldDestVal;
      planDestInput.value = oldOriginVal;
      selectedOrigin = oldDestObj || { name: oldDestVal };
      selectedDestination = oldOriginObj || { name: oldOriginVal };

      if (originClearBtn) originClearBtn.style.display = planOriginInput.value ? "flex" : "none";
      if (destClearBtn) destClearBtn.style.display = planDestInput.value ? "flex" : "none";

      showToast(`Swapped: ${planOriginInput.value} ⇄ ${planDestInput.value}`);

      // Auto-recalculate if itinerary is already rendered
      const planRes = document.getElementById("plan-result");
      if (planRes && planRes.querySelector(".result-summary")) {
        document.getElementById("plan-submit").click();
      }
    });
  }

  // Use My Location (GPS) Button ("from my way")
  if (myLocationBtn) {
    myLocationBtn.addEventListener("click", () => {
      if (!navigator.geolocation) {
        showToast("Geolocation is not supported by your browser.", "warn");
        return;
      }

      myLocationBtn.classList.add("is-loading");
      myLocationBtn.innerHTML = `<span class="gps-icon">⏳</span> Locating...`;

      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          myLocationBtn.classList.remove("is-loading");
          myLocationBtn.innerHTML = `<span class="gps-icon">⌖</span> My location`;

          const lat = parseFloat(pos.coords.latitude.toFixed(6));
          const lng = parseFloat(pos.coords.longitude.toFixed(6));

          let resolvedName = `Current Location (${lat.toFixed(2)}, ${lng.toFixed(2)})`;
          let resolvedDisplay = `GPS: ${lat}, ${lng}`;

          try {
            const revUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`;
            const resp = await fetch(revUrl, {
              headers: { "User-Agent": "ChargeWise-EV-TripPlanner/1.0" },
              signal: AbortSignal.timeout(3500)
            });
            if (resp.ok) {
              const revData = await resp.json();
              const addr = revData.address || {};
              const city = addr.city || addr.town || addr.suburb || addr.state_district || revData.name;
              if (city) {
                resolvedName = city;
                resolvedDisplay = revData.display_name || city;
              }
            }
          } catch (e) {
            // Find closest curated location if within 30km
            const closest = CURATED_LOCATIONS.map(c => ({
              ...c,
              dist: haversineKm(lat, lng, c.lat, c.lng)
            })).sort((a, b) => a.dist - b.dist)[0];
            if (closest && closest.dist < 30) {
              resolvedName = closest.name;
              resolvedDisplay = closest.displayName;
            }
          }

          planOriginInput.value = resolvedName;
          selectedOrigin = {
            name: resolvedName,
            displayName: resolvedDisplay,
            lat,
            lng,
            type: "gps"
          };
          if (originClearBtn) originClearBtn.style.display = "flex";
          showToast(`📍 Origin set to ${resolvedName}`);
        },
        (err) => {
          myLocationBtn.classList.remove("is-loading");
          myLocationBtn.innerHTML = `<span class="gps-icon">⌖</span> My location`;
          console.warn("Geolocation error:", err.message);
          showToast("Unable to detect GPS position. Please search your city.", "warn");
        },
        { timeout: 8000, enableHighAccuracy: true }
      );
    });
  }

  // Quick Corridors Chips
  document.querySelectorAll(".route-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      const from = chip.dataset.from;
      const to = chip.dataset.to;

      planOriginInput.value = from;
      planDestInput.value = to;

      const fromObj = CURATED_LOCATIONS.find(l => l.name.toLowerCase() === from.toLowerCase());
      const toObj = CURATED_LOCATIONS.find(l => l.name.toLowerCase() === to.toLowerCase());

      selectedOrigin = fromObj || { name: from };
      selectedDestination = toObj || { name: to };

      if (originClearBtn) originClearBtn.style.display = "flex";
      if (destClearBtn) destClearBtn.style.display = "flex";

      chip.classList.add("is-selected");
      setTimeout(() => chip.classList.remove("is-selected"), 400);

      showToast(`Selected corridor: ${from} → ${to}`);
    });
  });
}

document.getElementById("plan-submit").addEventListener("click", async () => {
  const originVal = (planOriginInput ? planOriginInput.value : "").trim();
  const destVal = (planDestInput ? planDestInput.value : "").trim();

  if (!originVal || !destVal) {
    showToast("Please enter both origin and destination locations.", "warn");
    return;
  }

  let vehicleEntry = null;
  let spec = null;
  const selVal = (planVehicleSel ? planVehicleSel.value : "") || "cat-tata-nexon-max";

  if (selVal.startsWith("cat-")) {
    const catId = selVal.replace("cat-", "");
    const cat = VEHICLE_CATALOG.find(c => c.id === catId);
    if (!cat) return showToast("Vehicle unavailable", "warn");
    vehicleEntry = { _id: null, nickname: `${cat.make} ${cat.model}`, modelId: cat.id };
    spec = vehicleSpec(cat.id);
  } else {
    vehicleEntry = garage.find(v => (v._id || v.id) === selVal);
    if (vehicleEntry) {
      spec = savedSpec(vehicleEntry);
    } else {
      return showToast("Vehicle unavailable", "warn");
    }
  }

  if (!spec) return showToast("Vehicle specifications unavailable", "warn");
  const startPercent = Number(startChargeInput.value);

  const originParam = selectedOrigin?.name?.toLowerCase() === originVal.toLowerCase() &&
    Number.isFinite(selectedOrigin.lat) && Number.isFinite(selectedOrigin.lng)
    ? selectedOrigin
    : originVal;
  const destParam = selectedDestination?.name?.toLowerCase() === destVal.toLowerCase() &&
    Number.isFinite(selectedDestination.lat) && Number.isFinite(selectedDestination.lng)
    ? selectedDestination
    : destVal;

  const planBtn = document.getElementById("plan-submit");
  planBtn.disabled = true;
  planBtn.textContent = "Calculating itinerary...";

  try {
    const payload = {
      origin: originParam,
      destination: destParam,
      startCharge: startPercent,
      modelId: vehicleEntry.modelId,
      ...(vehicleEntry.modelId === "custom" ? spec : {})
    };
    if (vehicleEntry._id && currentUser?.token) {
      payload.vehicleId = vehicleEntry._id;
    }

    const response = await apiRequest('/trips/simulate', 'POST', payload);
    const simResult = response.data;

    if (currentUser?.token) {
      try {
        await apiRequest('/trips', 'POST', {
          origin: originVal,
          destination: destVal,
          originCoords: simResult.route.originCoords,
          destCoords: simResult.route.destCoords,
          vehicleId: vehicleEntry._id || undefined,
          vehicleName: vehicleEntry.nickname,
          distanceKm: simResult.route.distanceKm,
          durationMinutes: simResult.route.durationMinutes,
          durationFormatted: simResult.route.durationFormatted,
          routingProvider: simResult.route.provider,
          startBattery: startPercent,
          arrivalBattery: simResult.finalArrivalPercent,
          needsStop: simResult.needsStop,
          recommendedStop: simResult.recommendedStop,
          stops: simResult.legs.map((leg) => ({
            city: leg.to,
            km: leg.distanceFromOriginKm,
            arrivePercent: leg.arrivePercent,
            chargingDurationMin: leg.chargingDurationMin || 0,
            estimatedCost: leg.chargingCost || 0,
          })),
          totalEnergyKWh: simResult.totalEnergyKWh,
          estimatedCost: simResult.estimatedCost,
        });
      } catch (saveErr) {
        showToast(`Trip planned, but history could not be saved: ${saveErr.message}`, "warn");
      }
    }

    renderTripResult(vehicleEntry, spec, simResult.route, simResult, startPercent);

    trips.push({
      label: `${originVal} → ${destVal}`,
      arrivalPercent: simResult.finalArrivalPercent,
      date: new Date().toISOString()
    });
    localStorage.setItem(CONFIG.STORAGE_TRIPS_KEY, JSON.stringify(trips.slice(-10)));

    showToast(`Trip planned: ${originVal} to ${destVal}`);
    renderHomeStats();
  } catch (err) {
    console.error("Trip planning error:", err);
    const hint = document.getElementById("plan-hint");
    if (hint) hint.textContent = err.message;
    showToast(err.message, "error");
  } finally {
    planBtn.disabled = false;
    planBtn.textContent = "Plan trip";
  }
});

function batteryGaugeSvg(percent) {
  const clamped = Math.max(0, Math.min(100, percent));
  const color = clamped >= 40 ? "var(--voltage)" : clamped >= 20 ? "var(--amber)" : "var(--danger)";
  const fillHeight = (clamped / 100) * 46;

  return `
    <svg viewBox="0 0 60 90" xmlns="http://www.w3.org/2000/svg">
      <rect x="20" y="4" width="20" height="6" rx="2" fill="var(--panel-border)"/>
      <rect x="6" y="10" width="48" height="76" rx="8" fill="none" stroke="var(--panel-border)" stroke-width="3"/>
      <rect x="11" y="${81 - fillHeight}" width="38" height="${fillHeight}" rx="4" fill="${color}"/>
      <text x="30" y="52" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="13" fill="${clamped < 25 ? 'var(--text)' : '#05130B'}">${Math.round(clamped)}%</text>
    </svg>`;
}

function renderTripResult(vehicleEntry, spec, route, sim, startPercent) {
  const container = document.getElementById("plan-result");
  const finalPct = sim.finalArrivalPercent;
  window.dispatchEvent(new CustomEvent("cw:route", {
    detail: { ...route, chargingStops: sim.chargingStops || [] },
  }));
  let alertHtml = "";

  const stopCount = sim.legs.filter((leg) => leg.chargingDurationMin > 0).length;
  const hasUnverifiedStop = route.requiresUnverifiedStop ||
    sim.legs.some((leg) => leg.chargingDurationMin > 0 && !leg.station);

  if (sim.needsStop) {
    const stopMessage = sim.recommendedStop
      ? `A compatible station is mapped at <strong>${escapeHtml(sim.recommendedStop.name)}</strong>.${hasUnverifiedStop ? " At least one additional required stop has no mapped compatible station." : ""}`
      : "No mapped compatible station was found for a required stop. This itinerary is not confirmed feasible.";
    alertHtml = `<div class="alert alert--warn">⚡ Route requires ${stopCount} charging stop${stopCount === 1 ? "" : "s"}. ${stopMessage} Charging estimates use a ${CONFIG.CHARGE_TO}% target. Confirm station availability and access before travel.</div>`;
  } else if (finalPct < 15) {
    alertHtml = `<div class="alert alert--warn">⚠️ Arrival charge is low (${finalPct}%). We recommend topping up at an intermediate charger to avoid range anxiety.</div>`;
  } else {
    alertHtml = `<div class="alert alert--ok">✓ Safe direct journey! You'll arrive with ~${finalPct}% battery remaining.</div>`;
  }

  const nodes = [{ name: route.from, km: 0, percent: startPercent, isCharge: false }];
  let cumulative = 0;

  sim.legs.forEach((leg) => {
    cumulative += leg.km;
    const isCharge = leg.chargingDurationMin > 0;
    nodes.push({
      name: isCharge && !leg.station
        ? "Unverified charging stop (no compatible station mapped)"
        : leg.station?.name || leg.to,
      km: cumulative,
      percent: leg.arrivePercent,
      isCharge,
      isUnverified: isCharge && !leg.station,
      cost: leg.chargingCost || 0,
      duration: leg.chargingDurationMin || 0
    });
  });

  const stopsHtml = nodes.map(node => `
    <div class="itin-stop ${node.isCharge ? "itin-stop--charge" : ""}">
      <div class="itin-stop__row">
        <span class="itin-stop__name">${escapeHtml(node.name)}</span>
        <span class="itin-stop__km">${Number(node.km.toFixed(1))} km</span>
      </div>
      ${node.km > 0 ? `<div class="itin-stop__meta">Arrive at ~${node.percent}% battery</div>` : `<div class="itin-stop__meta">Depart with ${node.percent}% battery</div>`}
      ${node.isCharge ? `
        <span class="itin-stop__badge">${node.isUnverified ? "Unverified stop" : `⚡ Charge to ${CONFIG.CHARGE_TO}%`} · ~${node.duration} mins (est. ₹${node.cost})</span>
      ` : ""}
    </div>`).join("");

  container.innerHTML = `
    <div class="result-summary">
      <div class="battery-gauge">
        ${batteryGaugeSvg(finalPct)}
      </div>
      <div class="result-summary__text">
        <h3>${escapeHtml(route.from)} → ${escapeHtml(route.to)}</h3>
        <p>${route.distanceKm} km${route.durationFormatted ? ` · ⏱️ ${route.durationFormatted}` : ''} · ${escapeHtml(vehicleEntry.nickname)} (${spec.rangeKm} km rated range)</p>
        ${route.provider ? `<span class="route-provider-tag">📡 ${escapeHtml(route.provider)}</span>` : ''}
      </div>
    </div>

    <!-- Verified Energy & Expense Metrics -->
    <div class="trip-metrics-row">
      <div class="metric-box">
        <span class="metric-box__label">Total Energy</span>
        <span class="metric-box__value">${sim.totalEnergyKWh || (route.distanceKm / spec.efficiency).toFixed(1)} kWh</span>
      </div>
      <div class="metric-box">
        <span class="metric-box__label">Estimated Charging Cost</span>
        <span class="metric-box__value">₹${sim.estimatedCost || 0}</span>
      </div>
      <div class="metric-box">
        <span class="metric-box__label">Arrival Battery</span>
        <span class="metric-box__value">${finalPct}%</span>
      </div>
    </div>

    ${alertHtml}
    <div class="itinerary__title">Trip Itinerary</div>
    <div class="itin-track">
      ${stopsHtml}
    </div>
  `;
}

/* ==========================================================================
   CHARGING STATIONS & TELEMETRY
   ========================================================================== */
async function loadStations() {
  try {
    if (!isBackendOnline) {
      chargers = [];
      stationLoadError = "Station records are unavailable while the server is offline.";
      return;
    }
    const res = await apiRequest('/stations');
    chargers = res.data;
    stationLoadError = "";
  } catch (err) {
    chargers = [];
    stationLoadError = err.message;
    console.warn("Could not load station records:", err.message);
  }
}

function renderChargerGrid() {
  const grid = document.getElementById("charger-grid");
  if (!grid) return;

  const filtered = chargers.filter(st => {
    const matchStatus = currentStatusFilter === 'all' || st.status === currentStatusFilter;
    const matchNetwork = currentNetworkFilter === 'all' || st.network === currentNetworkFilter;
    return matchStatus && matchNetwork;
  });

  if (filtered.length === 0) {
    const message = stationLoadError
      ? `Charging stations could not be loaded: ${escapeHtml(stationLoadError)}`
      : chargers.length
        ? "No charging stations match the selected filters."
        : "No charging station records are available.";
    grid.innerHTML = `<div class="panel" style="grid-column: 1 / -1; text-align: center; color: var(--text-faint); padding: 40px;">${message}</div>`;
    return;
  }

  grid.innerHTML = filtered.map(st => `
    <div class="charger-card" data-id="${st._id || st.id}">
      <div class="charger-card__top">
        <div>
          <div class="charger-card__name">${escapeHtml(st.name)}</div>
          <div class="charger-card__network">${escapeHtml(st.network)}</div>
          <span class="station-tag station-tag--simulated">
            ${escapeHtml(st.availabilityLabel || "Live availability unavailable")}
          </span>
        </div>
        <span class="charger-card__status status--${st.status}">
          <i class="dot dot--${st.status}"></i>${statusLabel(st.status)}
        </span>
      </div>
      <div class="charger-card__meta">
        <span><strong>${st.powerKW || "Unknown"}</strong>${st.powerKW ? " kW" : ""}</span>
        <span><strong>${st.connector}</strong></span>
        <span>${st.isLiveVerified && st.tariffPerKWh ? `₹${st.tariffPerKWh}/kWh (provider)` : "Tariff unavailable"}</span>
      </div>
    </div>
  `).join("");
}

function statusLabel(s) {
  return { available: "Available", busy: "In use", offline: "Offline" }[s] || "Unknown";
}

async function tickChargerTelemetry() {
  if (telemetryInProgress || document.hidden ||
      document.getElementById("page-history")?.hidden !== false) return;
  telemetryInProgress = true;
  try {
    await loadStations();
    renderChargerGrid();
    updateDashboardOnlineStat();
  } finally {
    telemetryInProgress = false;
  }
}

function setTelemetryPolling(enabled) {
  if (telemetryTimer) {
    clearInterval(telemetryTimer);
    telemetryTimer = null;
  }
  if (enabled) telemetryTimer = setInterval(tickChargerTelemetry, 60000);
}

// Filter Event Listeners
const networkFilterSelect = document.getElementById("station-network-filter");
if (networkFilterSelect) {
  networkFilterSelect.addEventListener("change", (e) => {
    currentNetworkFilter = e.target.value;
    renderChargerGrid();
  });
}

document.querySelectorAll("[data-status-filter]").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-status-filter]").forEach(b => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    currentStatusFilter = btn.dataset.statusFilter;
    renderChargerGrid();
  });
});

/* ==========================================================================
   CHARGING HISTORY & SESSION LOGGING
   ========================================================================== */
async function loadAndRenderHistory() {
  await loadStations();
  renderChargerGrid();

  try {
    if (currentUser?.token) {
      const res = await apiRequest('/sessions');
      chargingHistory = res.data;
    } else {
      const stored = localStorage.getItem(CONFIG.STORAGE_SESSIONS_KEY);
      chargingHistory = stored ? JSON.parse(stored) : [];
    }
  } catch (err) {
    chargingHistory = [];
    showToast(`Could not load charging history: ${err.message}`, "error");
  }

  const tbody = document.querySelector("#history-table tbody");
  if (!tbody) return;

  if (chargingHistory.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--text-faint);padding:24px;">No past charging sessions recorded yet. Click <strong>+ Log Session</strong> to add one.</td></tr>`;
    return;
  }

  tbody.innerHTML = chargingHistory.map(h => `
    <tr>
      <td>${escapeHtml(h.dateFormatted || h.date || 'Recent')}</td>
      <td>${escapeHtml(h.station)}</td>
      <td>${escapeHtml(h.vehicle)}</td>
      <td>${escapeHtml(h.energy || `${h.energyKWh} kWh`)}</td>
      <td><strong>${escapeHtml(h.cost || `₹${h.costNum}`)}</strong></td>
    </tr>
  `).join("");
}

// Log Session Modal Event Handlers
const logSessionBtn = document.getElementById("log-session-btn");
const modalCloseBtn = document.getElementById("session-modal-close");
const modalCancelBtn = document.getElementById("modal-session-cancel");
const modalForm = document.getElementById("session-modal-form");

if (logSessionBtn) {
  logSessionBtn.addEventListener("click", () => {
    sessionModal.hidden = false;
    document.getElementById("modal-station").value = "";
    document.getElementById("modal-vehicle").value = garage[0]?.nickname || "My EV";
    document.getElementById("modal-energy").value = "30.0";
    document.getElementById("modal-cost").value = "435";
  });
}

function closeSessionModal() {
  if (sessionModal) sessionModal.hidden = true;
}

if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeSessionModal);
if (modalCancelBtn) modalCancelBtn.addEventListener("click", closeSessionModal);

if (modalForm) {
  modalForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const station = document.getElementById("modal-station").value.trim();
    const vehicle = document.getElementById("modal-vehicle").value.trim();
    const energyKWh = parseFloat(document.getElementById("modal-energy").value);
    const costNum = parseFloat(document.getElementById("modal-cost").value);

    if (!station || !vehicle || isNaN(energyKWh) || isNaN(costNum)) {
      alert("Please fill in all session fields.");
      return;
    }

    const newSession = {
      station,
      vehicle,
      energyKWh,
      energy: `${energyKWh.toFixed(1)} kWh`,
      costNum,
      cost: `₹${Math.round(costNum)}`,
      dateFormatted: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    };

    try {
      if (currentUser?.token) {
        await apiRequest('/sessions', 'POST', newSession);
        showToast("Charging session saved successfully");
      } else {
        chargingHistory.unshift(newSession);
        localStorage.setItem(CONFIG.STORAGE_SESSIONS_KEY, JSON.stringify(chargingHistory));
        showToast("Session recorded locally");
      }
      closeSessionModal();
      await loadAndRenderHistory();
    } catch (err) {
      alert("Could not log session: " + err.message);
    }
  });
}

/* ==========================================================================
   DASHBOARD OVERVIEW
   ========================================================================== */
function updateDashboardOnlineStat() {
  const el = document.getElementById("dash-online");
  if (!el || document.getElementById("page-dashboard").hidden) return;
  const verified = chargers.filter(c => c.isLiveVerified);
  if (!verified.length) {
    el.textContent = "Unavailable";
    return;
  }
  const online = verified.filter(c => c.status === "available").length;
  el.innerHTML = `${online}<span class="dash-card__of">/ ${verified.length}</span>`;
}

async function loadAndRenderDashboard() {
  try {
    if (currentUser?.token) {
      const res = await apiRequest('/dashboard');
      const data = res.data;

      document.getElementById("dash-vehicles").textContent = data.vehicles;
      document.getElementById("dash-trips").textContent = data.trips;
      document.getElementById("dash-efficiency").textContent = data.avgEfficiency;
      document.getElementById("dash-online").textContent = data.liveAvailabilityAvailable
        ? `${data.onlineChargersNum} / ${data.totalChargersNum}`
        : "Unavailable";

      renderDashboardBars(data.recentTrips || []);
      return;
    }
  } catch (err) {
    if (currentUser?.token) {
      showToast(`Could not load your dashboard: ${err.message}`, "error");
      document.getElementById("dash-vehicles").textContent = "—";
      document.getElementById("dash-trips").textContent = "—";
      document.getElementById("dash-efficiency").textContent = "—";
      renderDashboardBars([]);
      return;
    }
  }

  // Fallback to local calculation
  document.getElementById("dash-vehicles").textContent = garage.length;
  document.getElementById("dash-trips").textContent = trips.length;
  updateDashboardOnlineStat();

  const avgEff = garage.length
    ? (garage.reduce((sum, v) => sum + (savedSpec(v)?.efficiency || 0), 0) / garage.length).toFixed(1) + " km/kWh"
    : "—";

  document.getElementById("dash-efficiency").textContent = avgEff;
  renderDashboardBars(trips);
}

function renderDashboardBars(tripList) {
  const barsEl = document.getElementById("dash-bars");
  const emptyEl = document.getElementById("dash-bars-empty");
  if (!barsEl || !emptyEl) return;

  if (!tripList || tripList.length === 0) {
    barsEl.innerHTML = "";
    emptyEl.style.display = "block";
  } else {
    emptyEl.style.display = "none";
    barsEl.innerHTML = tripList.map(t => {
      const pct = Math.max(5, Math.min(100, t.arrivalPercent));
      const cls = pct < 20 ? "danger" : pct < 40 ? "warn" : "";
      return `
        <div class="bar" title="${escapeHtml(t.label || 'Trip')}: ${pct}% arrival battery">
          <div class="bar__fill ${cls}" style="height:${pct}%"></div>
          <div class="bar__label">${t.arrivalPercent}%</div>
        </div>`;
    }).join("");
  }
}

function renderHomeStats() {
  const vEl = document.getElementById("home-stat-vehicles");
  const tEl = document.getElementById("home-stat-trips");
  if (vEl) vEl.textContent = garage.length;
  if (tEl) tEl.textContent = trips.length;
}

function titleCase(str) {
  return str.replace(/\b\w/g, c => c.toUpperCase());
}

function escapeHtml(str) {
  if (!str) return "";
  const d = document.createElement("div");
  d.textContent = String(str);
  return d.innerHTML;
}

/* ==========================================================================
   INITIALIZATION
   ========================================================================== */
async function initApp() {
  header.hidden = true;
  pages.forEach(p => p.hidden = p.dataset.page !== "auth");
  await checkBackendHealth();

  // Check saved session in local storage
  const savedAuth = localStorage.getItem(CONFIG.STORAGE_AUTH_KEY);
  const legacyToken = localStorage.getItem("chargewise_token");
  if (savedAuth || legacyToken) {
    try {
      const savedUser = savedAuth ? JSON.parse(savedAuth) : { token: legacyToken };
      if (!savedUser?.token) throw new Error("Stored session did not contain a token.");
      if (!isBackendOnline) {
        goTo("auth");
        showToast("The saved session can't be verified while the server is offline.", "warn");
        return;
      }
      const response = await apiRequest('/auth/me');
      await showAppShell({ ...response.data, token: savedUser.token, isGuest: false });
      return;
    } catch (e) {
      if (!localStorage.getItem(CONFIG.STORAGE_AUTH_KEY) &&
          !localStorage.getItem("chargewise_token")) {
        currentUser = null;
      } else {
        showToast(`Could not restore your saved session: ${e.message}`, "error");
      }
    }
  }

  // Initial load of stations
  await loadStations();
  renderChargerGrid();

  // Initial screen
  header.hidden = true;
  goTo("auth");
}

// Started by React after mounting original components.
export {goTo, initApp};
export function navigateFromReact(page){if(!currentUser && !["auth","signedout"].includes(page)) return goTo("auth"); goTo(page,true);}
export function stopApp() {
  if (telemetryTimer) clearInterval(telemetryTimer);
  telemetryTimer = null;
}