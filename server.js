const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const PORT = Number(process.env.PORT || 3000);
const OWNER_SETUP_KEY = String(process.env.OWNER_SETUP_KEY || "").trim();
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const ACTIVITY_LOG_FILE = path.join(DATA_DIR, "activity.log.jsonl");
const SESSION_TTL_MS = Number(process.env.SESSION_TTL_MS || 1000 * 60 * 60 * 24 * 7);
const SESSION_IDLE_TIMEOUT_MS = Number(process.env.SESSION_IDLE_TIMEOUT_MS || 1000 * 60 * 30);
const LOGIN_MAX_ATTEMPTS = Number(process.env.LOGIN_MAX_ATTEMPTS || 5);
const LOGIN_LOCK_MS = Number(process.env.LOGIN_LOCK_MS || 1000 * 60 * 15);
const MAX_JSON_BYTES = 5 * 1024 * 1024;

const sessions = new Map();
const loginAttempts = new Map();

function ensureStorage() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, "{}", "utf8");
  }
  if (!fs.existsSync(ACTIVITY_LOG_FILE)) {
    fs.writeFileSync(ACTIVITY_LOG_FILE, "", "utf8");
  }
}

function normalizeUsername(username) {
  return String(username || "").trim().toLowerCase();
}

function readUsers() {
  ensureStorage();
  try {
    return JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
  } catch (_error) {
    return {};
  }
}

function writeUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf8");
}

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function safeEqual(left, right) {
  const a = Buffer.from(left, "hex");
  const b = Buffer.from(right, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function createToken() {
  return crypto.randomBytes(32).toString("hex");
}

function commonHeaders(contentType, contentLength) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Cache-Control": "no-store",
    "Pragma": "no-cache",
    "Expires": "0",
    "Content-Type": contentType,
    "Content-Length": contentLength
  };
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, commonHeaders("application/json", Buffer.byteLength(body)));
  res.end(body);
}

function sendText(res, statusCode, text, type = "text/plain; charset=utf-8") {
  const body = String(text);
  res.writeHead(statusCode, commonHeaders(type, Buffer.byteLength(body)));
  res.end(body);
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > MAX_JSON_BYTES) {
        const err = new Error("Payload too large");
        err.code = "PAYLOAD_TOO_LARGE";
        reject(err);
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch (_error) {
        reject(new Error("Invalid JSON"));
      }
    });
    req.on("error", reject);
  });
}

function getBearerToken(req) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return null;
  }
  return header.slice(7).trim();
}

function getSession(token, options = {}) {
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;

  const now = Date.now();
  const touch = options.touch !== false;

  if (SESSION_IDLE_TIMEOUT_MS > 0 && now - (session.lastSeenAt || session.createdAt || now) > SESSION_IDLE_TIMEOUT_MS) {
    sessions.delete(token);
    return null;
  }

  if (session.expiresAt && now > session.expiresAt) {
    sessions.delete(token);
    return null;
  }

  if (touch) {
    session.lastSeenAt = now;
    if (SESSION_TTL_MS > 0) {
      session.expiresAt = now + SESSION_TTL_MS;
    }
    sessions.set(token, session);
  }

  return session;
}

function isOwnerOrAdmin(role) {
  return role === "owner" || role === "admin";
}

function hasOwner(users) {
  return Object.values(users).some((user) => user && user.role === "owner");
}

function validateNewUserInput(username, password) {
  if (username.length < 3) {
    return "Username must be at least 3 characters.";
  }
  if (password.length < 6) {
    return "Password must be at least 6 characters.";
  }
  return null;
}

function normalizeProfile(input) {
  const source = input || {};
  const legacyFullName = String(source.fullName || "").trim();
  const firstName = String(source.firstName || "").trim();
  const lastName = String(source.lastName || "").trim();
  const position = String(source.position || source.permission || "").trim();
  const email = String(source.email || "").trim().toLowerCase();
  const imageUrl = String(source.imageUrl || "").trim();

  const derivedFirst = firstName || (legacyFullName ? legacyFullName.split(/\s+/)[0] : "");
  const derivedLast = lastName || (legacyFullName ? legacyFullName.split(/\s+/).slice(1).join(" ") : "");
  const fullName = legacyFullName || [derivedFirst, derivedLast].filter(Boolean).join(" ");

  return { firstName: derivedFirst, lastName: derivedLast, fullName, position, email, imageUrl };
}

function validateProfileInput(profile) {
  if (profile.firstName.length > 50) {
    return "First name cannot exceed 50 characters.";
  }
  if (profile.lastName.length > 50) {
    return "Last name cannot exceed 50 characters.";
  }
  if (profile.fullName.length > 120) {
    return "Full name cannot exceed 120 characters.";
  }
  if (profile.position.length > 80) {
    return "Position cannot exceed 80 characters.";
  }
  if (profile.email.length > 120) {
    return "Email cannot exceed 120 characters.";
  }
  if (profile.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)) {
    return "Enter a valid email address.";
  }
  if (profile.imageUrl.length > 1500000) {
    return "Profile image is too large.";
  }
  if (profile.imageUrl && !/^data:image\//.test(profile.imageUrl) && !/^https?:\/\//.test(profile.imageUrl)) {
    return "Profile image must be an image URL or data URL.";
  }
  return null;
}


function getRequestIp(req) {
  const forwarded = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return forwarded || req.socket.remoteAddress || "unknown";
}

function appendActivity(event) {
  try {
    ensureStorage();
    fs.appendFileSync(ACTIVITY_LOG_FILE, JSON.stringify(event) + "\n", "utf8");
  } catch (_error) {
    // do not block auth flow on logging failure
  }
}

function logActivity(req, action, payload = {}) {
  appendActivity({
    ts: new Date().toISOString(),
    action,
    ip: getRequestIp(req),
    ...payload
  });
}

function getAttemptState(username) {
  const key = normalizeUsername(username);
  if (!key) return { key: "", attempts: 0, lockedUntil: 0 };
  const state = loginAttempts.get(key) || { attempts: 0, lockedUntil: 0 };
  if (state.lockedUntil && state.lockedUntil <= Date.now()) {
    loginAttempts.delete(key);
    return { key, attempts: 0, lockedUntil: 0 };
  }
  return { key, attempts: state.attempts || 0, lockedUntil: state.lockedUntil || 0 };
}

function registerLoginFailure(username) {
  const key = normalizeUsername(username);
  if (!key) return { attempts: 0, lockedUntil: 0 };

  const state = getAttemptState(key);
  const attempts = state.attempts + 1;
  const lockedUntil = attempts >= LOGIN_MAX_ATTEMPTS ? Date.now() + LOGIN_LOCK_MS : 0;
  const next = { attempts: lockedUntil ? 0 : attempts, lockedUntil };
  loginAttempts.set(key, next);
  return next;
}

function clearLoginFailures(username) {
  const key = normalizeUsername(username);
  if (key) loginAttempts.delete(key);
}
function serveStatic(req, res) {
  const requestPath = req.url === "/" ? "/index.html" : decodeURIComponent(req.url.split("?")[0]);
  const absolutePath = path.normalize(path.join(ROOT_DIR, requestPath));

  if (!absolutePath.startsWith(ROOT_DIR)) {
    sendText(res, 403, "Forbidden");
    return;
  }

  fs.readFile(absolutePath, (error, data) => {
    if (error) {
      sendText(res, 404, "Not found");
      return;
    }

    const ext = path.extname(absolutePath);
    const contentType = {
      ".html": "text/html; charset=utf-8",
      ".css": "text/css; charset=utf-8",
      ".js": "text/javascript; charset=utf-8",
      ".json": "application/json; charset=utf-8"
    }[ext] || "application/octet-stream";

    sendText(res, 200, data.toString("utf8"), contentType);
  });
}

async function handleApi(req, res) {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
    });
    res.end();
    return;
  }

  if (req.method === "POST" && req.url === "/api/register") {
    sendJson(res, 403, { error: "Public registration is disabled. Owner/Admin can create users in Settings." });
    return;
  }

  if (req.method === "GET" && req.url === "/api/bootstrap-status") {
    const users = readUsers();
    sendJson(res, 200, { needsOwnerSetup: !hasOwner(users) });
    return;
  }

  if (req.method === "POST" && req.url === "/api/register-first-owner") {
    const body = await parseJsonBody(req);
    const username = normalizeUsername(body.username);
    const password = String(body.password || "");
    const confirmPassword = String(body.confirmPassword || "");
    const setupKey = String(body.setupKey || "");

    const users = readUsers();
    if (hasOwner(users)) {
      sendJson(res, 403, { error: "Owner already exists. Use Settings to create users." });
      return;
    }

    if (!OWNER_SETUP_KEY) {
      sendJson(res, 503, { error: "Owner setup key is not configured on server." });
      return;
    }

    if (setupKey !== OWNER_SETUP_KEY) {
      logActivity(req, "owner_register_failed", { actor: username || "unknown", success: false, reason: "invalid_setup_key" });
      sendJson(res, 403, { error: "Invalid owner setup key." });
      return;
    }

    const validation = validateNewUserInput(username, password);
    if (validation) {
      sendJson(res, 400, { error: validation });
      return;
    }

    if (password !== confirmPassword) {
      sendJson(res, 400, { error: "Passwords do not match." });
      return;
    }

    if (users[username]) {
      sendJson(res, 409, { error: "Username already exists." });
      return;
    }

    const salt = crypto.randomBytes(16).toString("hex");
    const hash = hashPassword(password, salt);
    users[username] = { salt, hash, role: "owner", profile: { firstName: "", lastName: "", fullName: "", position: "", email: "", imageUrl: "" }, createdAt: new Date().toISOString() };
    writeUsers(users);

    logActivity(req, "owner_registered", { actor: username, success: true });
    sendJson(res, 201, { ok: true });
    return;
  }

  if (req.method === "POST" && req.url === "/api/users/create") {
    const token = getBearerToken(req);
    const session = getSession(token);

    if (!session) {
      sendJson(res, 401, { error: "Unauthorized" });
      return;
    }

    if (!isOwnerOrAdmin(session.role)) {
      sendJson(res, 403, { error: "Only Owner/Admin can create users." });
      return;
    }

    const body = await parseJsonBody(req);
    const username = normalizeUsername(body.username);
    const password = String(body.password || "");
    const role = String(body.role || "user").toLowerCase();

    const validation = validateNewUserInput(username, password);
    if (validation) {
      sendJson(res, 400, { error: validation });
      return;
    }

    const safeRole = ["user", "admin", "owner"].includes(role) ? role : "user";
    const users = readUsers();

    if (users[username]) {
      sendJson(res, 409, { error: "Username already exists." });
      return;
    }

    const salt = crypto.randomBytes(16).toString("hex");
    const hash = hashPassword(password, salt);
    users[username] = { salt, hash, role: safeRole, profile: { firstName: "", lastName: "", fullName: "", position: "", email: "", imageUrl: "" }, createdAt: new Date().toISOString() };
    writeUsers(users);

    logActivity(req, "user_created", { actor: session.username, target: username, role: safeRole, success: true });
    sendJson(res, 201, { ok: true });
    return;
  }

  if (req.method === "POST" && req.url === "/api/users/reset-password") {
    const session = getSession(getBearerToken(req));
    if (!session) {
      sendJson(res, 401, { error: "Unauthorized" });
      return;
    }

    if (!isOwnerOrAdmin(session.role)) {
      sendJson(res, 403, { error: "Only Owner/Admin can reset user passwords." });
      return;
    }

    const body = await parseJsonBody(req);
    const username = normalizeUsername(body.username);
    const newPassword = String(body.newPassword || "");
    const confirmPassword = String(body.confirmPassword || "");

    if (!username || !newPassword || !confirmPassword) {
      sendJson(res, 400, { error: "Fill all reset fields." });
      return;
    }

    if (newPassword !== confirmPassword) {
      sendJson(res, 400, { error: "New passwords do not match." });
      return;
    }

    const validation = validateNewUserInput(username, newPassword);
    if (validation) {
      sendJson(res, 400, { error: validation });
      return;
    }

    const users = readUsers();
    const user = users[username];
    if (!user) {
      sendJson(res, 404, { error: "Username not found." });
      return;
    }

    const newSalt = crypto.randomBytes(16).toString("hex");
    const newHash = hashPassword(newPassword, newSalt);
    user.salt = newSalt;
    user.hash = newHash;
    users[username] = user;
    writeUsers(users);

    logActivity(req, "password_reset", { actor: session.username, target: username, success: true });
    sendJson(res, 200, { ok: true });
    return;
  }
  if (req.method === "POST" && req.url === "/api/users/profile") {
    const session = getSession(getBearerToken(req));
    if (!session) {
      sendJson(res, 401, { error: "Unauthorized" });
      return;
    }

    const body = await parseJsonBody(req);
    const profile = normalizeProfile({ firstName: body.firstName, lastName: body.lastName, fullName: body.fullName, position: body.position, email: body.email, imageUrl: body.imageUrl });
    const profileError = validateProfileInput(profile);
    if (profileError) {
      sendJson(res, 400, { error: profileError });
      return;
    }

    const users = readUsers();
    const user = users[session.username];
    if (!user) {
      sendJson(res, 404, { error: "User not found." });
      return;
    }

    user.profile = profile;
    users[session.username] = user;
    writeUsers(users);

    sendJson(res, 200, { ok: true, profile });
    return;
  }

  if (req.method === "POST" && req.url === "/api/users/change-password") {
    const session = getSession(getBearerToken(req));
    if (!session) {
      sendJson(res, 401, { error: "Unauthorized" });
      return;
    }

    const body = await parseJsonBody(req);
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");
    const confirmPassword = String(body.confirmPassword || "");

    if (!currentPassword || !newPassword || !confirmPassword) {
      sendJson(res, 400, { error: "Fill all password fields." });
      return;
    }

    if (newPassword !== confirmPassword) {
      sendJson(res, 400, { error: "New passwords do not match." });
      return;
    }

    const users = readUsers();
    const user = users[session.username];
    if (!user) {
      sendJson(res, 404, { error: "User not found." });
      return;
    }

    const currentHash = hashPassword(currentPassword, user.salt);
    if (!safeEqual(currentHash, user.hash)) {
      logActivity(req, "password_change_failed", { actor: session.username, success: false, reason: "wrong_current_password" });
      sendJson(res, 401, { error: "Current password is incorrect." });
      return;
    }

    const newPasswordValidation = validateNewUserInput(session.username, newPassword);
    if (newPasswordValidation) {
      sendJson(res, 400, { error: newPasswordValidation });
      return;
    }

    const newSalt = crypto.randomBytes(16).toString("hex");
    const newHash = hashPassword(newPassword, newSalt);
    user.salt = newSalt;
    user.hash = newHash;
    users[session.username] = user;
    writeUsers(users);

    logActivity(req, "password_changed", { actor: session.username, success: true });
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.method === "POST" && req.url === "/api/login") {
    const body = await parseJsonBody(req);
    const rawUsername = String(body.username || "").trim();
    const username = normalizeUsername(rawUsername);
    const password = String(body.password || "");

    const attemptState = getAttemptState(username);
    if (attemptState.lockedUntil && attemptState.lockedUntil > Date.now()) {
      const retryAfterSeconds = Math.ceil((attemptState.lockedUntil - Date.now()) / 1000);
      logActivity(req, "login_locked", { actor: username || "unknown", success: false, retryAfterSeconds });
      sendJson(res, 429, { error: "Too many failed login attempts. Try again later.", retryAfterSeconds });
      return;
    }

    const users = readUsers();
    const user = users[username] || users[rawUsername];

    if (!user) {
      const lock = registerLoginFailure(username);
      logActivity(req, "login_failed", { actor: username || "unknown", success: false, reason: "invalid_credentials", lockedUntil: lock.lockedUntil || null });
      sendJson(res, 401, { error: "Invalid username or password." });
      return;
    }

    const attemptedHash = hashPassword(password, user.salt);
    if (!safeEqual(attemptedHash, user.hash)) {
      const lock = registerLoginFailure(username);
      logActivity(req, "login_failed", { actor: username, success: false, reason: "invalid_credentials", lockedUntil: lock.lockedUntil || null });
      sendJson(res, 401, { error: "Invalid username or password." });
      return;
    }

    clearLoginFailures(username);

    const token = createToken();
    const now = Date.now();
    sessions.set(token, {
      username,
      role: user.role || "user",
      createdAt: now,
      lastSeenAt: now,
      expiresAt: SESSION_TTL_MS > 0 ? now + SESSION_TTL_MS : 0
    });

    logActivity(req, "login_success", { actor: username, success: true, role: user.role || "user" });
    sendJson(res, 200, { token, username, role: user.role || "user" });
    return;
  }

  if (req.method === "GET" && req.url === "/api/me") {
    const session = getSession(getBearerToken(req));
    if (!session) {
      sendJson(res, 401, { error: "Unauthorized" });
      return;
    }

    const users = readUsers();
    const user = users[session.username] || {};
    sendJson(res, 200, {
      username: session.username,
      role: session.role || "user",
      profile: normalizeProfile(user.profile || {})
    });
    return;
  }

  if (req.method === "POST" && req.url === "/api/logout") {
    const token = getBearerToken(req);
    if (token) {
      const session = getSession(token, { touch: false });
      if (session) {
        logActivity(req, "logout", { actor: session.username, success: true });
      }
      sessions.delete(token);
    }
    sendJson(res, 200, { ok: true });
    return;
  }

  sendJson(res, 404, { error: "Not found" });
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.url.startsWith("/api/")) {
      await handleApi(req, res);
      return;
    }

    serveStatic(req, res);
  } catch (error) {
    if (error && error.code === "PAYLOAD_TOO_LARGE") {
      sendJson(res, 413, { error: "Profile image is too large. Please upload a smaller image." });
      return;
    }
    if (error && error.message === "Invalid JSON") {
      sendJson(res, 400, { error: "Invalid JSON" });
      return;
    }
    sendJson(res, 500, { error: "Internal server error" });
  }
});

ensureStorage();
server.listen(PORT, () => {
  console.log(`Time Tracker running at http://localhost:${PORT}`);
});










