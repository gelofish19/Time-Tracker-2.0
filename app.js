const TOKEN_KEY = "ttAuthToken";
const UI_SETTINGS_KEY = "ttUiSettings";
const PROFILE_OVERRIDES_KEY = "ttProfileOverrides";
const API_BASE = window.location.port === "3000" ? "" : "http://localhost:3000";
const API_BASE_FALLBACKS = ["", "http://localhost:3000", "http://127.0.0.1:3000"];
const CLIENT_IDLE_TIMEOUT_MS = Number(window.localStorage.getItem("ttSessionIdleMs") || 1000 * 60 * 30);

const byId = (id) => document.getElementById(id);

const authView = byId("authView");
const appView = byId("appView");
const authForm = byId("authForm");
const usernameInput = byId("username");
const passwordInput = byId("password");
const authSubmit = byId("authSubmit");
const authMessage = byId("authMessage");
const logoutBtn = byId("logout");
const authTitle = byId("authTitle");
const authBrandBadge = byId("authBrandBadge");
const authBrandImage = byId("authBrandImage");

const sideItems = Array.from(document.querySelectorAll(".side-item"));
const pages = Array.from(document.querySelectorAll(".page"));

const liveClock = byId("liveClock");
const startPauseBtn = byId("startPauseBtn");
const breakBtn = byId("breakBtn");
const startPauseIcon = byId("startPauseIcon");
const clientSelect = byId("clientSelect");
const projectSelect = byId("projectSelect");
const taskSelect = byId("taskSelect");
const currentDateTime = byId("currentDateTime");

const statToday = byId("statToday");
const statWeek = byId("statWeek");
const statMonth = byId("statMonth");
const statProjects = byId("statProjects");
const statTeam = byId("statTeam");
const statTodayMeta = byId("statTodayMeta");
const statTodayProgress = byId("statTodayProgress");
const statTodayTarget = byId("statTodayTarget");
const statWeekMeta = byId("statWeekMeta");
const statWeekProgress = byId("statWeekProgress");
const statWeekGraph = byId("statWeekGraph");
const statMonthMeta = byId("statMonthMeta");
const statMonthProgress = byId("statMonthProgress");
const statMonthGraph = byId("statMonthGraph");
const recentEntries = byId("recentEntries");
const welcomeGreeting = byId("welcomeGreeting");
const welcomeName = byId("welcomeName");
const welcomePosition = byId("welcomePosition");
const welcomeAvatar = byId("welcomeAvatar");
const breakTotal = byId("breakTotal");
const breakCount = byId("breakCount");
const breakAvg = byId("breakAvg");
const breakList = byId("breakList");

const brandName = byId("brandName");
const brandBadge = byId("brandBadge");
const brandImage = byId("brandImage");

const settingsAccessText = byId("settingsAccessText");
const settingsTabButtons = Array.from(document.querySelectorAll(".settings-tab-btn"));
const settingsTabPanels = Array.from(document.querySelectorAll(".settings-tab-panel"));
const settingBrandName = byId("settingBrandName");
const settingAccent = byId("settingAccent");
const settingTheme = byId("settingTheme");
const settingLogoMode = byId("settingLogoMode");
const settingLogoBgColorWrap = byId("settingLogoBgColorWrap");
const settingLogoBgColor = byId("settingLogoBgColor");
const settingLogoBgAlphaWrap = byId("settingLogoBgAlphaWrap");
const settingLogoBgAlpha = byId("settingLogoBgAlpha");
const settingLogoBgAlphaValue = byId("settingLogoBgAlphaValue");
const settingInitialWrap = byId("settingInitialWrap");
const settingEmojiWrap = byId("settingEmojiWrap");
const settingUploadWrap = byId("settingUploadWrap");
const settingBadgeInitial = byId("settingBadgeInitial");
const settingLogoEmojiPicker = byId("settingLogoEmojiPicker");
const settingLogoEmojiCustomWrap = byId("settingLogoEmojiCustomWrap");
const settingLogoEmojiCustom = byId("settingLogoEmojiCustom");
const settingLogoFile = byId("settingLogoFile");
const saveSettingsBtn = byId("saveSettingsBtn");

const profileForm = byId("profileForm");
const profileDisplayUsername = byId("profileDisplayUsername");
const profileDisplayRole = byId("profileDisplayRole");
const profileFirstName = byId("profileFirstName");
const profileLastName = byId("profileLastName");
const profileEmail = byId("profileEmail");
const profileImageInput = byId("profileImage");
const profileImagePreview = byId("profileImagePreview");
const profileMessage = byId("profileMessage");

const securityForm = byId("securityForm");
const securityCurrentPassword = byId("securityCurrentPassword");
const securityNewPassword = byId("securityNewPassword");
const securityConfirmPassword = byId("securityConfirmPassword");
const securityMessage = byId("securityMessage");

const createUserForm = byId("createUserForm");
const createUsername = byId("createUsername");
const createPassword = byId("createPassword");
const createRole = byId("createRole");
const createUserMessage = byId("createUserMessage");
const resetUserPasswordForm = byId("resetUserPasswordForm");
const resetUsername = byId("resetUsername");
const resetNewPassword = byId("resetNewPassword");
const resetConfirmPassword = byId("resetConfirmPassword");
const resetUserPasswordBtn = byId("resetUserPasswordBtn");
const resetUserPasswordMessage = byId("resetUserPasswordMessage");

const sidebarUser = byId("sidebarUser");
const sidebarUserTrigger = byId("sidebarUserTrigger");
const sidebarUserMenu = byId("sidebarUserMenu");
const sidebarUserSettings = byId("sidebarUserSettings");
const sidebarUserLogout = byId("sidebarUserLogout");
const sidebarUserName = byId("sidebarUserName");
const sidebarUserEmail = byId("sidebarUserEmail");
const sidebarUserRole = byId("sidebarUserRole");
const sidebarUserAvatar = byId("sidebarUserAvatar");
const sidebarUserAvatarImage = byId("sidebarUserAvatarImage");
const sidebarUserAvatarInitial = byId("sidebarUserAvatarInitial");

const mockProjects = [
  { id: "p1", client: "CQL Projects (Internal)", name: "CQL Projects (Internal)", tasks: ["No task", "Design System", "Backend API"] },
  { id: "p2", client: "Acme Corp", name: "Client Redesign", tasks: ["No task", "Landing Revamp", "QA Testing"] },
  { id: "p3", client: "Internal Ops", name: "Ops Improvement", tasks: ["No task", "Sprint Planning", "Time Audit"] }
];

let timerState = {
  elapsedSeconds: 0,
  isRunning: false,
  startedAt: "",
  onBreak: false,
  breakStartedAt: "",
  breakElapsedSeconds: 0,
  projectId: "",
  projectName: "",
  taskName: "No task",
  note: "",
  updatedAt: ""
};
let timerTickerId = null;
let dateTimeTickerId = null;
let idleTimerId = null;
let overviewData = {
  timer: { ...timerState },
  recentEntries: [],
  breakSummary: { totalSeconds: 0, count: 0, averageSeconds: 0, items: [] },
  stats: { todaySeconds: 0, weekSeconds: 0, monthSeconds: 0, projectsCount: 0, teamCount: 1 }
};
let currentUser = {
  username: "",
  role: "user",
  profile: { firstName: "", lastName: "", fullName: "", position: "", email: "", imageUrl: "" }
};
let uploadedLogoDataUrl = "";
let pendingProfileImageDataUrl = "";

const uiSettings = {
  brandName: "Ideahub Solutions Inc.",
  accent: "#4c8bff",
  theme: "dark",
  logoMode: "initial",
  badgeInitial: "I",
  logoEmoji: "??",
  logoBgColor: "#4c8bff",
  logoBgAlpha: 1
};

function setMessage(text, ok = false) {
  if (!authMessage) return;
  authMessage.textContent = text;
  authMessage.classList.toggle("success", ok);
}

function setInlineMessage(element, text, ok = false) {
  if (!element) return;
  element.textContent = text;
  element.classList.toggle("success", ok);
}

function normalizeProfileClient(profile) {
  const source = profile || {};
  const legacyFullName = String(source.fullName || "").trim();
  const firstName = String(source.firstName || "").trim();
  const lastName = String(source.lastName || "").trim();
  const derivedFirst = firstName || (legacyFullName ? legacyFullName.split(/\s+/)[0] : "");
  const derivedLast = lastName || (legacyFullName ? legacyFullName.split(/\s+/).slice(1).join(" ") : "");

  return {
    firstName: derivedFirst,
    lastName: derivedLast,
    fullName: legacyFullName || [derivedFirst, derivedLast].filter(Boolean).join(" "),
    position: String(source.position || source.permission || "").trim(),
    email: String(source.email || "").trim(),
    imageUrl: String(source.imageUrl || "").trim()
  };
}
function readProfileOverrides() {
  try {
    const raw = localStorage.getItem(PROFILE_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch (_error) {
    return {};
  }
}

function writeProfileOverrides(overrides) {
  localStorage.setItem(PROFILE_OVERRIDES_KEY, JSON.stringify(overrides || {}));
}

function getProfileOverride(username) {
  const key = String(username || "").trim().toLowerCase();
  if (!key) return null;
  const all = readProfileOverrides();
  return all[key] || null;
}

function setProfileOverride(username, profilePatch) {
  const key = String(username || "").trim().toLowerCase();
  if (!key) return;
  const all = readProfileOverrides();
  all[key] = {
    ...(all[key] || {}),
    ...(profilePatch || {})
  };
  writeProfileOverrides(all);
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("Failed to read image file."));
    reader.readAsDataURL(file);
  });
}

function loadImageElement(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to process image."));
    img.src = src;
  });
}

async function readProfileImageDataUrl(file) {
  const rawDataUrl = await readFileAsDataUrl(file);
  if (!file || !String(file.type || "").startsWith("image/")) return rawDataUrl;

  const img = await loadImageElement(rawDataUrl);
  const maxSide = 720;
  const longest = Math.max(img.width, img.height) || 1;
  const scale = Math.min(1, maxSide / longest);

  const width = Math.max(1, Math.round(img.width * scale));
  const height = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return rawDataUrl;

  ctx.drawImage(img, 0, 0, width, height);

  let quality = 0.86;
  let dataUrl = canvas.toDataURL("image/jpeg", quality);
  while (dataUrl.length > 900000 && quality > 0.5) {
    quality -= 0.08;
    dataUrl = canvas.toDataURL("image/jpeg", quality);
  }

  return dataUrl;
}
function updateProfileImagePreview() {
  if (!profileImagePreview) return;
  const currentImage = currentUser.profile && currentUser.profile.imageUrl ? currentUser.profile.imageUrl.trim() : "";
  if (currentImage) {
    profileImagePreview.src = currentImage;
    profileImagePreview.classList.remove("hidden");
  } else {
    profileImagePreview.classList.add("hidden");
    profileImagePreview.removeAttribute("src");
  }
}

function setToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const candidates = Array.from(new Set([
    API_BASE,
    ...API_BASE_FALLBACKS
  ].filter((base) => !(base === "" && window.location.protocol === "file:"))));

  let lastError = null;

  for (const base of candidates) {
    try {
      const response = await fetch(`${base}${path}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {})
        }
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const err = new Error(data.error || "Request failed");
        err.status = response.status;

        if (response.status === 404 && String(path).startsWith("/api/")) {
          lastError = err;
          continue;
        }

        throw err;
      }

      return data;
    } catch (error) {
      if (error instanceof TypeError || error.status === 404) {
        lastError = error;
        continue;
      }
      throw error;
    }
  }

  if (lastError instanceof TypeError) {
    throw new Error("Cannot reach auth server. Run node server.js and open http://localhost:3000");
  }
  throw lastError || new Error("Request failed");
}

function formatHoursMinutes(totalMinutes) {
  const totalSeconds = Math.max(0, Math.round(Number(totalMinutes || 0) * 60));
  const h = String(Math.floor(totalSeconds / 3600)).padStart(2, "0");
  const m = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
  const s = String(totalSeconds % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}
function formatTimer(seconds) {
  const h = String(Math.floor(seconds / 3600)).padStart(2, "0");
  const m = String(Math.floor((seconds % 3600) / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function normalizeTimerStateClient(rawState) {
  const source = rawState || {};
  return {
    elapsedSeconds: Math.max(0, Number(source.elapsedSeconds || 0)),
    isRunning: Boolean(source.isRunning),
    startedAt: String(source.startedAt || ""),
    onBreak: Boolean(source.onBreak),
    breakStartedAt: String(source.breakStartedAt || ""),
    breakElapsedSeconds: Math.max(0, Number(source.breakElapsedSeconds || 0)),
    projectId: String(source.projectId || ""),
    projectName: String(source.projectName || ""),
    taskName: String(source.taskName || "No task"),
    note: String(source.note || ""),
    updatedAt: String(source.updatedAt || "")
  };
}

function getLiveElapsedSeconds(state) {
  const timer = normalizeTimerStateClient(state);

  if (timer.onBreak && timer.breakStartedAt) {
    const breakStartedMs = Date.parse(timer.breakStartedAt);
    if (Number.isFinite(breakStartedMs)) {
      const nowMs = Date.now();
      if (nowMs > breakStartedMs) {
        return Math.floor(timer.breakElapsedSeconds + (nowMs - breakStartedMs) / 1000);
      }
    }
    return Math.floor(timer.breakElapsedSeconds);
  }

  if (!timer.isRunning || !timer.startedAt) return Math.floor(timer.elapsedSeconds);
  const startedMs = Date.parse(timer.startedAt);
  if (!Number.isFinite(startedMs)) return Math.floor(timer.elapsedSeconds);
  const nowMs = Date.now();
  if (nowMs <= startedMs) return Math.floor(timer.elapsedSeconds);
  return Math.floor(timer.elapsedSeconds + (nowMs - startedMs) / 1000);
}

function formatShortTime(iso) {
  const stamp = Date.parse(String(iso || ""));
  if (!Number.isFinite(stamp)) return "--:--";
  return new Date(stamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
function renderLiveClock() {
  if (!liveClock) return;
  const totalSeconds = Math.max(0, Math.floor(Number((overviewData.stats && overviewData.stats.todaySeconds) || 0)));
  const currentSeconds = Math.max(0, Math.floor(getLiveElapsedSeconds(timerState)));
  liveClock.innerHTML = `<span class="clock-total">${formatTimer(totalSeconds)}</span><span class="clock-sep">|</span><span class="clock-current">${formatTimer(currentSeconds)}</span>`;
}


function setTimerState(nextState) {
  timerState = normalizeTimerStateClient(nextState);
  overviewData.timer = { ...timerState };
  renderStartPauseIcon();
  renderLiveClock();
}

function stopTimerTicker() {
  if (!timerTickerId) return;
  clearInterval(timerTickerId);
  timerTickerId = null;
}

function startTimerTicker() {
  if (timerTickerId) clearInterval(timerTickerId);
  timerTickerId = setInterval(() => {
    renderLiveClock();
  }, 250);
}

async function refreshTimeOverview() {
  const token = getToken();
  if (!token) return;

  const result = await request("/api/time/overview", {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });

  overviewData = {
    timer: normalizeTimerStateClient(result.timer),
    recentEntries: Array.isArray(result.recentEntries) ? result.recentEntries : [],
    breakSummary: result.breakSummary || { totalSeconds: 0, count: 0, averageSeconds: 0, items: [] },
    stats: result.stats || { todaySeconds: 0, weekSeconds: 0, monthSeconds: 0, projectsCount: 0, teamCount: 1 }
  };

  setTimerState(overviewData.timer);
  renderStatsAndActivity();
}
function hexToRgba(hex, alpha) {
  const clean = String(hex || "#4c8bff").replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((ch) => ch + ch).join("") : clean.padEnd(6, "0").slice(0, 6);
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function persistUiSettings() {
  localStorage.setItem(UI_SETTINGS_KEY, JSON.stringify({ settings: uiSettings, uploadedLogoDataUrl }));
}

function loadUiSettings() {
  try {
    const raw = localStorage.getItem(UI_SETTINGS_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (parsed.settings) Object.assign(uiSettings, parsed.settings);
    if (typeof parsed.uploadedLogoDataUrl === "string") uploadedLogoDataUrl = parsed.uploadedLogoDataUrl;
  } catch (_error) {
    // ignore
  }
}

function applySettings() {
  if (brandName) brandName.textContent = uiSettings.brandName;
  if (authTitle) authTitle.textContent = uiSettings.brandName;

  if (brandBadge) {
    brandBadge.textContent = uiSettings.logoMode === "emoji" ? (uiSettings.logoEmoji || "??") : (uiSettings.badgeInitial || "I");
    brandBadge.style.backgroundColor = hexToRgba(uiSettings.logoBgColor, uiSettings.logoBgAlpha);
    brandBadge.style.border = "1px solid " + hexToRgba(uiSettings.logoBgColor, Math.max(uiSettings.logoBgAlpha, 0.35));
  }
  if (authBrandBadge) {
    authBrandBadge.textContent = uiSettings.logoMode === "emoji" ? (uiSettings.logoEmoji || "??") : (uiSettings.badgeInitial || "I");
    authBrandBadge.style.backgroundColor = hexToRgba(uiSettings.logoBgColor, uiSettings.logoBgAlpha);
    authBrandBadge.style.border = "1px solid " + hexToRgba(uiSettings.logoBgColor, Math.max(uiSettings.logoBgAlpha, 0.35));
  }

  document.documentElement.style.setProperty("--accent", uiSettings.accent);
  document.documentElement.style.setProperty("--accent-soft", uiSettings.accent + "33");
  document.body.classList.toggle("theme-light", uiSettings.theme === "light");

  const useImage = uiSettings.logoMode === "upload" && uploadedLogoDataUrl;
  const authUseImage = Boolean(uploadedLogoDataUrl);

  if (brandImage) {
    brandImage.classList.toggle("hidden", !useImage);
    if (useImage) brandImage.src = uploadedLogoDataUrl;
  }
  if (authBrandImage) {
    authBrandImage.classList.toggle("hidden", !authUseImage);
    if (authUseImage) authBrandImage.src = uploadedLogoDataUrl;
  }

  if (brandBadge) {
    brandBadge.classList.toggle("hidden", !!useImage);
  }
  if (authBrandBadge) {
    authBrandBadge.classList.toggle("hidden", !!authUseImage);
  }
}

function canEditSettings() {
  return currentUser.role === "owner" || currentUser.role === "admin";
}

function updateEmojiCustomField() {
  if (!settingLogoEmojiPicker || !settingLogoEmojiCustomWrap) return;
  settingLogoEmojiCustomWrap.classList.toggle("hidden", settingLogoEmojiPicker.value !== "custom");
}

function updateLogoModeFields() {
  if (!settingLogoMode) return;
  const mode = settingLogoMode.value;
  const isUpload = mode === "upload";
  if (settingInitialWrap) settingInitialWrap.classList.toggle("hidden", mode !== "initial");
  if (settingEmojiWrap) settingEmojiWrap.classList.toggle("hidden", mode !== "emoji");
  if (settingUploadWrap) settingUploadWrap.classList.toggle("hidden", !isUpload);
  if (settingLogoBgColorWrap) settingLogoBgColorWrap.classList.toggle("hidden", isUpload);
  if (settingLogoBgAlphaWrap) settingLogoBgAlphaWrap.classList.toggle("hidden", isUpload);
  updateEmojiCustomField();
}

function renderSettingsForm() {
  if (!settingBrandName) return;

  settingBrandName.value = uiSettings.brandName;
  if (settingAccent) settingAccent.value = uiSettings.accent;
  if (settingTheme) settingTheme.value = uiSettings.theme;
  if (settingLogoMode) settingLogoMode.value = uiSettings.logoMode;
  if (settingLogoBgColor) settingLogoBgColor.value = uiSettings.logoBgColor;
  if (settingLogoBgAlpha) settingLogoBgAlpha.value = String(Math.round(uiSettings.logoBgAlpha * 100));
  if (settingLogoBgAlphaValue && settingLogoBgAlpha) settingLogoBgAlphaValue.textContent = `${settingLogoBgAlpha.value}%`;
  if (settingBadgeInitial) settingBadgeInitial.value = uiSettings.badgeInitial;

  const presetEmojis = ["??", "??", "??", "??", "??", "?"];
  if (settingLogoEmojiPicker) {
    if (presetEmojis.includes(uiSettings.logoEmoji)) {
      settingLogoEmojiPicker.value = uiSettings.logoEmoji;
      if (settingLogoEmojiCustom) settingLogoEmojiCustom.value = "";
    } else {
      settingLogoEmojiPicker.value = "custom";
      if (settingLogoEmojiCustom) settingLogoEmojiCustom.value = uiSettings.logoEmoji;
    }
  }

  if (profileDisplayUsername) profileDisplayUsername.value = currentUser.username || "";
  if (profileDisplayRole) profileDisplayRole.value = currentUser.role || "user";
  if (profileFirstName) profileFirstName.value = (currentUser.profile && currentUser.profile.firstName) || "";
  if (profileLastName) profileLastName.value = (currentUser.profile && currentUser.profile.lastName) || "";

  if (profileEmail) profileEmail.value = (currentUser.profile && currentUser.profile.email) || "";
  updateProfileImagePreview();
  setInlineMessage(profileMessage, "");
  setInlineMessage(securityMessage, "");

  const editable = canEditSettings();
  if (settingsAccessText) {
    settingsAccessText.textContent = editable
      ? "You can edit branding and create users from this panel."
      : "Read-only: only Owner/Admin can edit settings and create users.";
  }

  [
    settingBrandName, settingAccent, settingTheme, settingLogoMode,
    settingLogoBgColor, settingLogoBgAlpha, settingBadgeInitial,
    settingLogoEmojiPicker, settingLogoEmojiCustom, settingLogoFile,
    saveSettingsBtn, createUsername, createPassword, createRole, resetUsername, resetNewPassword, resetConfirmPassword, resetUserPasswordBtn
  ].forEach((el) => {
    if (el) el.disabled = !editable;
  });

  if (createUserForm) createUserForm.classList.toggle("hidden", !editable);
  if (resetUserPasswordForm) resetUserPasswordForm.classList.toggle("hidden", !editable);
  if (createUserMessage) {
    createUserMessage.textContent = "";
    createUserMessage.classList.remove("success");
  }

  updateLogoModeFields();
  renderSidebarUser();
}


function renderClientOptions() {
  if (!clientSelect) return;
  const clients = Array.from(new Set(mockProjects.map((p) => String(p.client || "Unassigned").trim()).filter(Boolean)));
  clientSelect.innerHTML = "";

  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = "All Clients";
  clientSelect.appendChild(allOption);

  clients.forEach((clientName) => {
    const option = document.createElement("option");
    option.value = clientName;
    option.textContent = clientName;
    clientSelect.appendChild(option);
  });
}
function renderProjectOptions() {
  if (!projectSelect) return;
  projectSelect.innerHTML = "";
  const selectedClient = clientSelect ? clientSelect.value : "all";
  const projects = mockProjects.filter((project) => selectedClient === "all" || project.client === selectedClient);
  const safeProjects = projects.length ? projects : mockProjects;

  safeProjects.forEach((project) => {
    const option = document.createElement("option");
    option.value = project.id;
    option.textContent = project.name;
    projectSelect.appendChild(option);
  });
  renderTaskOptions();
}

function renderTaskOptions() {
  if (!taskSelect || !projectSelect) return;
  taskSelect.innerHTML = "";
  const selectedClient = clientSelect ? clientSelect.value : "all";
  const projects = mockProjects.filter((p) => selectedClient === "all" || p.client === selectedClient);
  const safeProjects = projects.length ? projects : mockProjects;
  const selected = safeProjects.find((p) => p.id === projectSelect.value) || safeProjects[0];
  if (!selected) return;

  selected.tasks.forEach((task) => {
    const option = document.createElement("option");
    option.value = task;
    option.textContent = task;
    taskSelect.appendChild(option);
  });
}

function getFirstName() {
  const profile = currentUser.profile || {};
  const firstName = String(profile.firstName || "").trim();
  if (firstName) return firstName;

  const fullName = String(profile.fullName || "").trim();
  if (fullName) return fullName.split(/\s+/)[0];

  const username = String(currentUser.username || "").trim();
  if (username) return username.split(/[._\-\s]+/)[0];

  return "User";
}

function initialsFromName(name) {
  return String(name || "")
    .split(/\s+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "U";
}

function buildAvatarDataUrl(name) {
  const initials = initialsFromName(name);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#89c24b"/><stop offset="100%" stop-color="#1f5b33"/></linearGradient></defs><rect width="80" height="80" rx="40" fill="url(#g)"/><text x="40" y="48" text-anchor="middle" font-size="28" font-family="Manrope, sans-serif" fill="#f4ffe8" font-weight="800">${initials}</text></svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
function getLocationAwareGreeting() {
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
  const hourText = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    hour12: false,
    timeZone
  }).format(new Date());
  const hour = Number.parseInt(hourText, 10);

  if (hour < 12) return { greeting: "Good morning", emoji: "&#9728;&#65039;" };
  if (hour < 18) return { greeting: "Good afternoon", emoji: "&#127811;" };
  return { greeting: "Good evening", emoji: "&#127769;" };
}

function renderWelcomeBanner() {
  if (!welcomeGreeting || !welcomeName || !welcomeAvatar) return;

  const { greeting, emoji } = getLocationAwareGreeting();
  const firstName = getFirstName();

  welcomeGreeting.innerHTML = `<span aria-hidden="true">${emoji}</span> ${greeting}`;
  welcomeName.innerHTML = `Welcome, <span class="welcome-name-accent">${firstName}</span>`;
  if (welcomePosition) welcomePosition.textContent = getDisplayRole();

  const profile = currentUser.profile || {};
  const profileImage = String(profile.imageUrl || "").trim();

  if (profileImage) {
    welcomeAvatar.style.backgroundImage = `url("${profileImage}")`;
    welcomeAvatar.classList.remove("is-empty");
  } else {
    welcomeAvatar.style.backgroundImage = "";
    welcomeAvatar.classList.add("is-empty");
  }
}

function renderBreakTracker() {
  if (!breakTotal || !breakCount || !breakAvg || !breakList) return;

  const summary = overviewData.breakSummary || { totalSeconds: 0, count: 0, averageSeconds: 0, items: [] };
  breakTotal.textContent = formatTimer(Math.floor(Number(summary.totalSeconds || 0)));
  breakCount.textContent = String(Number(summary.count || 0));
  breakAvg.textContent = formatTimer(Math.floor(Number(summary.averageSeconds || 0)));

  breakList.innerHTML = "";
  const items = (Array.isArray(summary.items) ? summary.items : []).slice(0, 4);
  items.forEach((entry) => {
    const li = document.createElement("li");
    li.innerHTML = `<div><p class="break-label">Break</p><p class="break-meta">${formatShortTime(entry.startAt)}-${formatShortTime(entry.endAt)}</p></div><span class="break-time">${formatTimer(Math.floor(Number(entry.durationSeconds || 0)))}</span>`;
    breakList.appendChild(li);
  });
}

function toPercent(value, target) {
  if (!target || target <= 0) return 0;
  const percent = (value / target) * 100;
  return Math.max(0, Math.min(100, Number(percent.toFixed(1))));
}

function renderMiniBars(container, values) {
  if (!container) return;
  const bars = Array.from(container.querySelectorAll(".mini-bar"));
  const arr = Array.isArray(values) ? values : [];
  const max = Math.max(1, ...arr.map((v) => Number(v || 0)));

  bars.forEach((bar, idx) => {
    const val = Math.max(0, Number(arr[idx] || 0));
    const pct = Math.max(12, Math.round((val / max) * 100));
    bar.style.setProperty("--bar-h", `${pct}%`);
    bar.title = formatTimer(Math.floor(val));
  });
}
function renderStatsAndActivity() {
  const stats = overviewData.stats || {};

  const todaySeconds = Math.floor(Number(stats.todaySeconds || 0));
  const weekSeconds = Math.floor(Number(stats.weekSeconds || 0));
  const monthSeconds = Math.floor(Number(stats.monthSeconds || 0));
  const todayTargetSeconds = Math.floor(Number(stats.todayTargetSeconds || (8 * 3600)));
  const weekTargetSeconds = Math.floor(Number(stats.weekTargetSeconds || (40 * 3600)));
  const monthTargetSeconds = Math.floor(Number(stats.monthTargetSeconds || (160 * 3600)));

  const todayPercent = toPercent(todaySeconds, todayTargetSeconds);
  const weekPercent = toPercent(weekSeconds, weekTargetSeconds);
  const monthPercent = toPercent(monthSeconds, monthTargetSeconds);

  renderWelcomeBanner();
  if (statToday) statToday.textContent = formatTimer(todaySeconds);
  if (statWeek) statWeek.textContent = formatTimer(weekSeconds);
  if (statMonth) statMonth.textContent = formatTimer(monthSeconds);
  if (statProjects) statProjects.textContent = String(Number(stats.projectsCount || 0));
  if (statTeam) statTeam.textContent = String(Number(stats.teamCount || 1));

  if (statTodayMeta) statTodayMeta.textContent = `${Number(stats.todayEntriesCount || 0)} entries today`;
  if (statTodayProgress) statTodayProgress.style.width = `${todayPercent}%`;
  if (statTodayTarget) statTodayTarget.textContent = `${todayPercent.toFixed(1)}% of 8h target`;

  if (statWeekMeta) statWeekMeta.textContent = `Target: 40h - ${weekPercent.toFixed(1)}% complete`;
  if (statWeekProgress) statWeekProgress.style.width = `${weekPercent}%`;
  renderMiniBars(statWeekGraph, stats.weekDailySeconds || []);

  if (statMonthMeta) statMonthMeta.textContent = `Target: 160h - ${monthPercent.toFixed(1)}% complete`;
  if (statMonthProgress) statMonthProgress.style.width = `${monthPercent}%`;
  renderMiniBars(statMonthGraph, stats.month4WeekSeconds || []);

  renderBreakTracker();

  if (!recentEntries) return;
  recentEntries.innerHTML = "";
  const items = (Array.isArray(overviewData.recentEntries) ? overviewData.recentEntries : []).slice(0, 5);
  items.forEach((entry) => {
    const li = document.createElement("li");
    const projectName = String(entry.projectName || "No project");
    const taskName = String(entry.taskName || "No task");
    li.innerHTML = `<div><p class="entry-title">${taskName}</p><p class="entry-meta">${projectName}</p></div><span class="entry-time">${formatTimer(Math.floor(Number(entry.durationSeconds || 0)))}</span>`;
    recentEntries.appendChild(li);
  });
}
function showPage(pageName) {
  sideItems.forEach((item) => item.classList.toggle("is-active", item.dataset.page === pageName));
  pages.forEach((page) => {
    const isTarget = page.id === `page-${pageName}`;
    page.classList.toggle("hidden", !isTarget);
    page.classList.toggle("is-active", isTarget);
  });
}

function setSettingsTab(tabName = "profile") {
  settingsTabButtons.forEach((button) => {
    const active = button.dataset.settingsTab === tabName;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  });

  settingsTabPanels.forEach((panel) => {
    panel.classList.toggle("is-active", panel.dataset.settingsPanel === tabName);
  });
}

function renderStartPauseIcon() {
  const isRunning = Boolean(timerState.isRunning);
  const isOnBreak = Boolean(timerState.onBreak);
  if (startPauseIcon) startPauseIcon.innerHTML = isRunning ? "&#9632;" : "&#9654;";
  if (startPauseBtn) {
    startPauseBtn.classList.toggle("is-active", isRunning);
    startPauseBtn.setAttribute("aria-label", isRunning ? "Stop timer" : "Start timer");
  }
  if (liveClock) {
    liveClock.classList.toggle("is-running", isRunning);
    liveClock.classList.toggle("is-break", isOnBreak);
  }
  renderLiveClock();
  if (breakBtn) breakBtn.classList.toggle("is-active", isOnBreak);
}
function renderCurrentDateTime() {
  if (!currentDateTime) return;

  const now = new Date();
  const datePart = new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "2-digit",
    year: "numeric"
  }).format(now);

  const timeParts = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  }).formatToParts(now);

  const hour = timeParts.find((part) => part.type === "hour")?.value || "00";
  const minute = timeParts.find((part) => part.type === "minute")?.value || "00";
  const second = timeParts.find((part) => part.type === "second")?.value || "00";
  const dayPeriod = timeParts.find((part) => part.type === "dayPeriod")?.value || "AM";
  const tz = new Intl.DateTimeFormat("en-US", { timeZoneName: "short" })
    .formatToParts(now)
    .find((part) => part.type === "timeZoneName")?.value || "UTC";

  const colonClass = now.getSeconds() % 2 === 0 ? "datetime-colon" : "datetime-colon off";
  currentDateTime.innerHTML = `<span class="datetime-date">${datePart}</span> <span class="datetime-sep">|</span> <span class="datetime-time">${hour}<span class="${colonClass}">:</span>${minute}<span class="${colonClass}">:</span>${second} ${dayPeriod}</span> <span class="datetime-tz">${tz}</span>`;
}

function startDateTimeTicker() {
  renderCurrentDateTime();
  if (dateTimeTickerId) clearInterval(dateTimeTickerId);
  dateTimeTickerId = setInterval(renderCurrentDateTime, 1000);
}
function showApp(userData) {
  currentUser = {
    username: userData.username,
    role: userData.role || "user",
    profile: normalizeProfileClient(userData.profile)
  };

  const profileOverride = getProfileOverride(currentUser.username);
  if (profileOverride) {
    currentUser.profile = normalizeProfileClient({ ...currentUser.profile, ...profileOverride });
  }

  if (authView) {
    authView.classList.add("hidden");
    authView.style.display = "none";
  }
  if (appView) {
    appView.classList.remove("hidden");
    appView.style.display = "grid";
  }
  renderSettingsForm();
  applySettings();
  renderSidebarUser();
  showPage("home");

}
function showAuth() {
  if (appView) {
    appView.classList.add("hidden");
    appView.style.display = "none";
  }
  if (authView) {
    authView.classList.remove("hidden");
    authView.style.display = "grid";
  }
  if (authForm) authForm.reset();
  if (authSubmit) authSubmit.textContent = "Login";
  renderSidebarUser();
  setMessage("");

}
function stopIdleTimer() {
  if (idleTimerId) {
    clearTimeout(idleTimerId);
    idleTimerId = null;
  }
}

function resetIdleTimer() {
  stopIdleTimer();
  if (!getToken()) return;
  idleTimerId = setTimeout(async () => {
    await handleLogout(true);
  }, CLIENT_IDLE_TIMEOUT_MS);
}

async function handleAuthAction() {
  const username = (usernameInput && usernameInput.value || "").trim();
  const password = passwordInput ? passwordInput.value : "";

  if (!username || !password) {
    setMessage("Enter username and password.");
    return;
  }

  try {
    const result = await request("/api/login", {
      method: "POST",
      body: JSON.stringify({ username, password })
    });
    setToken(result.token);

    try {
      const me = await request("/api/me", {
        method: "GET",
        headers: { Authorization: `Bearer ${result.token}` }
      });
      showApp(me);
      await refreshTimeOverview();
    } catch (_error) {
      showApp({ username: result.username, role: result.role, profile: {} });
      await refreshTimeOverview();
    }
  } catch (error) {
    setMessage(error.message);
  }
}

if (authForm) {
  authForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    await handleAuthAction();
  });
}


async function handleLogout(isIdle = false) {
  const token = getToken();
  try {
    if (token) {
      await request("/api/timer/reset", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
      await request("/api/logout", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    }
  } catch (_error) {
    // ignore
  }

  clearToken();
  stopTimerTicker();
  timerState = normalizeTimerStateClient(null);
  overviewData = {
    timer: { ...timerState },
    recentEntries: [],
    breakSummary: { totalSeconds: 0, count: 0, averageSeconds: 0, items: [] },
    stats: { todaySeconds: 0, weekSeconds: 0, monthSeconds: 0, projectsCount: 0, teamCount: 1 }
  };
  if (liveClock) liveClock.textContent = "00:00:00 | 00:00:00";
  renderStartPauseIcon();
  currentUser = {
    username: "",
    role: "user",
    profile: { firstName: "", lastName: "", fullName: "", position: "", email: "", imageUrl: "" }
  };
  pendingProfileImageDataUrl = "";
  closeSidebarUserMenu();
  showAuth();
}

if (logoutBtn) {
  logoutBtn.addEventListener("click", handleLogout);
}

if (sidebarUserLogout) {
  sidebarUserLogout.addEventListener("click", handleLogout);
}

if (sidebarUserSettings) {
  sidebarUserSettings.addEventListener("click", () => {
    showPage("settings");
    renderSettingsForm();
    setSettingsTab("profile");
    closeSidebarUserMenu();
  });
}

if (sidebarUserTrigger) {
  sidebarUserTrigger.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleSidebarUserMenu();
  });
}

const idleEvents = ["click", "keydown", "mousemove", "scroll", "touchstart"];
idleEvents.forEach((eventName) => {
  document.addEventListener(eventName, () => {
    if (getToken()) resetIdleTimer();
  }, { passive: true });
});
document.addEventListener("click", (event) => {
  if (!sidebarUser || !sidebarUserMenu) return;
  if (!sidebarUser.contains(event.target)) {
    closeSidebarUserMenu();
  }
});

sideItems.forEach((item) => {
  item.addEventListener("click", () => {
    showPage(item.dataset.page);
    if (item.dataset.page === "settings") {
      renderSettingsForm();
      setSettingsTab("profile");
    }
  });
});

settingsTabButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setSettingsTab(button.dataset.settingsTab || "profile");
  });
});

if (clientSelect) clientSelect.addEventListener("change", renderProjectOptions);
if (projectSelect) projectSelect.addEventListener("change", renderTaskOptions);
if (settingLogoMode) settingLogoMode.addEventListener("change", updateLogoModeFields);
if (settingLogoEmojiPicker) settingLogoEmojiPicker.addEventListener("change", updateEmojiCustomField);
if (settingLogoBgAlpha) {
  settingLogoBgAlpha.addEventListener("input", () => {
    if (settingLogoBgAlphaValue) settingLogoBgAlphaValue.textContent = `${settingLogoBgAlpha.value}%`;
  });
}

function getSelectedTimerPayload() {
  const selectedProject = mockProjects.find((project) => project.id === (projectSelect ? projectSelect.value : ""));
  const selectedClientName = selectedProject ? String(selectedProject.client || "") : (clientSelect ? clientSelect.value : "");
  return {
    clientName: selectedClientName === "all" ? "" : selectedClientName,
    projectId: selectedProject ? selectedProject.id : "",
    projectName: selectedProject ? selectedProject.name : "",
    taskName: taskSelect ? taskSelect.value : "No task",
    note: ""
  };
}

async function toggleTimer() {
  const token = getToken();
  if (!token) return;

  if (timerState.isRunning) {
    const result = await request("/api/timer/reset", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` }
    });
    setTimerState(result.timer);
    await refreshTimeOverview();
    return;
  }

  const result = await request("/api/timer/toggle", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(getSelectedTimerPayload())
  });
  setTimerState(result.timer);
  await refreshTimeOverview();
}

async function toggleBreak() {
  const token = getToken();
  if (!token) return;
  const result = await request("/api/timer/break/toggle", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` }
  });
  setTimerState(result.timer);
  await refreshTimeOverview();
}

if (startPauseBtn) {
  startPauseBtn.addEventListener("click", async () => {
    try {
      await toggleTimer();
    } catch (error) {
      setMessage(error.message || "Timer request failed.");
    }
  });
}

if (breakBtn) {
  breakBtn.addEventListener("click", async () => {
    try {
      await toggleBreak();
    } catch (error) {
      setMessage(error.message || "Break request failed.");
    }
  });
}

if (profileFirstName) {
  profileFirstName.addEventListener("input", () => {
    if (!currentUser.profile) currentUser.profile = {};
    currentUser.profile.firstName = profileFirstName.value;
    const last = currentUser.profile.lastName || "";
    currentUser.profile.fullName = [profileFirstName.value.trim(), String(last).trim()].filter(Boolean).join(" ");
    renderWelcomeBanner();
    renderSidebarUser();
  });
}

if (profileLastName) {
  profileLastName.addEventListener("input", () => {
    if (!currentUser.profile) currentUser.profile = {};
    currentUser.profile.lastName = profileLastName.value;
    const first = currentUser.profile.firstName || "";
    currentUser.profile.fullName = [String(first).trim(), profileLastName.value.trim()].filter(Boolean).join(" ");
    renderWelcomeBanner();
    renderSidebarUser();
  });
}
if (profileForm) {
  profileForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const firstName = profileFirstName ? profileFirstName.value.trim() : "";
    const lastName = profileLastName ? profileLastName.value.trim() : "";

    const email = profileEmail ? profileEmail.value.trim() : "";
    const fullName = [firstName, lastName].filter(Boolean).join(" ");

    try {
      let imageUrl = currentUser.profile && currentUser.profile.imageUrl ? currentUser.profile.imageUrl : "";
      if (pendingProfileImageDataUrl) {
        imageUrl = pendingProfileImageDataUrl;
      } else if (profileImageInput && profileImageInput.files && profileImageInput.files[0]) {
        imageUrl = await readProfileImageDataUrl(profileImageInput.files[0]);
      }

      const result = await request("/api/users/profile", {
        method: "POST",
        headers: { Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ firstName, lastName, fullName, position: (currentUser.profile && currentUser.profile.position) || "", email, imageUrl })
      });

      currentUser.profile = normalizeProfileClient(result.profile);
      if (pendingProfileImageDataUrl && !currentUser.profile.imageUrl) {
        currentUser.profile.imageUrl = pendingProfileImageDataUrl;
      }
      setProfileOverride(currentUser.username, {
        firstName: currentUser.profile.firstName,
        lastName: currentUser.profile.lastName,
        fullName: currentUser.profile.fullName,
        position: currentUser.profile.position,
        email: currentUser.profile.email,
        imageUrl: currentUser.profile.imageUrl
      });
      pendingProfileImageDataUrl = "";
      if (profileImageInput) profileImageInput.value = "";
      renderSettingsForm();
      renderWelcomeBanner();
      renderSidebarUser();
      setInlineMessage(profileMessage, "Profile updated.", true);
    } catch (error) {
      setInlineMessage(profileMessage, error.message);
    }
  });
}

if (profileImageInput) {
  profileImageInput.addEventListener("change", async () => {
    if (!profileImageInput.files || !profileImageInput.files[0]) return;
    try {
      const previewUrl = await readProfileImageDataUrl(profileImageInput.files[0]);
      pendingProfileImageDataUrl = previewUrl;

      if (profileImagePreview) {
        profileImagePreview.src = previewUrl;
        profileImagePreview.classList.remove("hidden");
      }

      setInlineMessage(profileMessage, "Image selected. Click Save Profile to apply.");
    } catch (error) {
      setInlineMessage(profileMessage, error.message || "Failed to load selected image.");
    }
  });
}

if (securityForm) {
  securityForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const currentPassword = securityCurrentPassword ? securityCurrentPassword.value : "";
    const newPassword = securityNewPassword ? securityNewPassword.value : "";
    const confirmPassword = securityConfirmPassword ? securityConfirmPassword.value : "";

    if (!currentPassword || !newPassword || !confirmPassword) {
      setInlineMessage(securityMessage, "Fill all password fields.");
      return;
    }

    try {
      await request("/api/users/change-password", {
        method: "POST",
        headers: { Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword })
      });

      securityForm.reset();
      setInlineMessage(securityMessage, "Password updated.", true);
    } catch (error) {
      setInlineMessage(securityMessage, error.message);
    }
  });
}

if (saveSettingsBtn) {
  saveSettingsBtn.addEventListener("click", () => {
    if (!canEditSettings()) return;

    uiSettings.brandName = (settingBrandName && settingBrandName.value.trim()) || uiSettings.brandName;
    uiSettings.accent = settingAccent ? settingAccent.value : uiSettings.accent;
    uiSettings.theme = settingTheme ? settingTheme.value : uiSettings.theme;
    uiSettings.logoMode = settingLogoMode ? settingLogoMode.value : uiSettings.logoMode;
    uiSettings.logoBgColor = (settingLogoBgColor && settingLogoBgColor.value) || "#4c8bff";
    uiSettings.logoBgAlpha = settingLogoBgAlpha ? Math.min(1, Math.max(0, Number(settingLogoBgAlpha.value) / 100)) : uiSettings.logoBgAlpha;
    uiSettings.badgeInitial = ((settingBadgeInitial && settingBadgeInitial.value) || "I").trim().charAt(0) || "I";
    if (settingLogoEmojiPicker) {
      uiSettings.logoEmoji = settingLogoEmojiPicker.value === "custom"
        ? (((settingLogoEmojiCustom && settingLogoEmojiCustom.value) || "??").trim() || "??")
        : settingLogoEmojiPicker.value;
    }

    applySettings();
    persistUiSettings();
  });
}

if (settingLogoFile) {
  settingLogoFile.addEventListener("change", () => {
    const file = settingLogoFile.files && settingLogoFile.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      uploadedLogoDataUrl = String(reader.result || "");
      if (uiSettings.logoMode === "upload") applySettings();
      persistUiSettings();
    };
    reader.readAsDataURL(file);
  });
}

if (createUserForm) {
  createUserForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!canEditSettings()) return;

    const username = createUsername ? createUsername.value.trim() : "";
    const password = createPassword ? createPassword.value : "";
    const role = createRole ? createRole.value : "user";

    if (!username || !password) {
      if (createUserMessage) {
        createUserMessage.textContent = "Enter username and password.";
        createUserMessage.classList.remove("success");
      }
      return;
    }

    try {
      await request("/api/users/create", {
        method: "POST",
        headers: { Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ username, password, role })
      });

      if (createUserMessage) {
        createUserMessage.textContent = "User created.";
        createUserMessage.classList.add("success");
      }
      createUserForm.reset();
      if (createRole) createRole.value = "user";
    } catch (error) {
      if (createUserMessage) {
        createUserMessage.textContent = error.message;
        createUserMessage.classList.remove("success");
      }
    }
  });
}
if (resetUserPasswordForm) {
  resetUserPasswordForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!canEditSettings()) return;

    const username = resetUsername ? resetUsername.value.trim() : "";
    const newPassword = resetNewPassword ? resetNewPassword.value : "";
    const confirmPassword = resetConfirmPassword ? resetConfirmPassword.value : "";

    if (!username || !newPassword || !confirmPassword) {
      setInlineMessage(resetUserPasswordMessage, "Fill all reset fields.");
      return;
    }

    try {
      await request("/api/users/reset-password", {
        method: "POST",
        headers: { Authorization: `Bearer ${getToken()}` },
        body: JSON.stringify({ username, newPassword, confirmPassword })
      });

      resetUserPasswordForm.reset();
      setInlineMessage(resetUserPasswordMessage, "Password reset for user.", true);
    } catch (error) {
      setInlineMessage(resetUserPasswordMessage, error.message);
    }
  });
}
async function init() {
  loadUiSettings();
  renderClientOptions();
  renderProjectOptions();
  renderStatsAndActivity();
  applySettings();
  renderSettingsForm();
  renderStartPauseIcon();
  startDateTimeTicker();
  startTimerTicker();

  const token = getToken();
  if (!token) {
    showAuth();
    return;
  }

  try {
    const result = await request("/api/me", {
      method: "GET",
      headers: { Authorization: `Bearer ${token}` }
    });
    showApp(result);
    await refreshTimeOverview();
  } catch (_error) {
    clearToken();
    showAuth();
  }
}

init();

function getDisplayName() {
  const firstName = currentUser.profile && currentUser.profile.firstName ? currentUser.profile.firstName.trim() : "";
  const lastName = currentUser.profile && currentUser.profile.lastName ? currentUser.profile.lastName.trim() : "";
  const combined = [firstName, lastName].filter(Boolean).join(" ");
  if (combined) return combined;

  const fullName = currentUser.profile && currentUser.profile.fullName;
  if (fullName && fullName.trim()) return fullName.trim();
  return currentUser.username || "User";
}

function getDisplayEmail() {
  const email = currentUser.profile && currentUser.profile.email;
  if (email && email.trim()) return email.trim();
  return "No email set";
}

function getDisplayRole() {
  const position = currentUser.profile && (currentUser.profile.position || currentUser.profile.permission) ? String(currentUser.profile.position || currentUser.profile.permission).trim() : "";
  if (position) return position;

  const role = (currentUser.role || "user").toLowerCase();
  return role.charAt(0).toUpperCase() + role.slice(1);
}

function renderSidebarUser() {
  if (!sidebarUserName || !sidebarUserEmail || !sidebarUserRole || !sidebarUserAvatar) return;

  const name = getDisplayName();
  const email = getDisplayEmail();
  const role = getDisplayRole();
  const initials = name.split(" ").map((part) => part.trim()).filter(Boolean).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("") || "U";

  sidebarUserName.textContent = name;
  sidebarUserEmail.textContent = email;
  sidebarUserRole.textContent = role;

  const profileImage = currentUser.profile && currentUser.profile.imageUrl ? currentUser.profile.imageUrl.trim() : "";
  if (profileImage && sidebarUserAvatarImage && sidebarUserAvatarInitial) {
    sidebarUserAvatarImage.src = profileImage;
    sidebarUserAvatarImage.classList.remove("hidden");
    sidebarUserAvatarInitial.classList.add("hidden");
  } else {
    if (sidebarUserAvatarImage) {
      sidebarUserAvatarImage.classList.add("hidden");
      sidebarUserAvatarImage.removeAttribute("src");
    }
    if (sidebarUserAvatarInitial) {
      sidebarUserAvatarInitial.classList.remove("hidden");
      sidebarUserAvatarInitial.textContent = initials;
    } else {
      sidebarUserAvatar.textContent = initials;
    }
  }
}

function closeSidebarUserMenu() {
  if (!sidebarUserMenu || !sidebarUserTrigger) return;
  sidebarUserMenu.classList.add("hidden");
  sidebarUserTrigger.setAttribute("aria-expanded", "false");
}

function toggleSidebarUserMenu() {
  if (!sidebarUserMenu || !sidebarUserTrigger) return;
  const willOpen = sidebarUserMenu.classList.contains("hidden");
  sidebarUserMenu.classList.toggle("hidden", !willOpen);
  sidebarUserTrigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
}













