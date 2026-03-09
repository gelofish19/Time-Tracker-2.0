const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const SERVER_PATH = path.join(ROOT, "server.js");
const DATA_DIR = path.join(ROOT, "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const ACTIVITY_LOG_FILE = path.join(DATA_DIR, "activity.log.jsonl");

const PORT = Number(process.env.SMOKE_TEST_PORT || 3210);
const BASE_URL = `http://127.0.0.1:${PORT}`;

const OWNER_USERNAME = String(process.env.OWNER_TEST_USERNAME || "admin").trim();
const OWNER_PASSWORD = String(process.env.OWNER_TEST_PASSWORD || "admin123").trim();
const USE_EXTERNAL_SERVER = process.env.SMOKE_TEST_EXTERNAL_SERVER === "1";
const EXPECTED_MAX_ATTEMPTS = Number(process.env.SMOKE_TEST_LOGIN_MAX_ATTEMPTS || process.env.LOGIN_MAX_ATTEMPTS || 5);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function request(method, urlPath, body, token) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}${urlPath}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });

  const payload = await response.json().catch(() => ({}));
  return { status: response.status, payload };
}

function backupIfExists(filePath) {
  if (!fs.existsSync(filePath)) return null;
  return fs.readFileSync(filePath);
}

function restoreBackup(filePath, backupBuffer) {
  if (backupBuffer === null) {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    return;
  }
  fs.writeFileSync(filePath, backupBuffer);
}

async function waitForServerReady(serverProcess, timeoutMs = 10000) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    if (serverProcess.exitCode !== null) {
      throw new Error(`Server exited early with code ${serverProcess.exitCode}`);
    }

    try {
      const res = await fetch(`${BASE_URL}/`);
      if (res.ok) return;
    } catch (_error) {
      // retry
    }

    await sleep(200);
  }

  throw new Error("Timed out waiting for smoke-test server to start.");
}

async function run() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  const usersBackup = backupIfExists(USERS_FILE);
  const activityBackup = backupIfExists(ACTIVITY_LOG_FILE);

  let serverProcess = null;

  try {
    const now = Date.now();
    const adminUser = `admintest_${now}`;
    const userUser = `usertest_${now}`;
    const lockUser = `locktest_${now}`;

    const adminPass = "Admin#12345";
    const userPass = "User#12345";
    const userPass2 = "User#12346";
    const userPassReset = "User#12347";

    if (!USE_EXTERNAL_SERVER) {
      try {
        serverProcess = spawn(process.execPath, [SERVER_PATH], {
          cwd: ROOT,
          env: {
            ...process.env,
            PORT: String(PORT),
            OWNER_SETUP_KEY: String(process.env.OWNER_SETUP_KEY || "smoke-test-key"),
            LOGIN_MAX_ATTEMPTS: String(EXPECTED_MAX_ATTEMPTS),
            LOGIN_LOCK_MS: "60000",
            SESSION_IDLE_TIMEOUT_MS: "2000"
          },
          stdio: ["ignore", "pipe", "pipe"]
        });
      } catch (error) {
        if (error && error.code === "EPERM") {
          throw new Error("Cannot spawn test server in this environment (EPERM). Start server manually and rerun with SMOKE_TEST_EXTERNAL_SERVER=1.");
        }
        throw error;
      }

      let stderrLog = "";
      serverProcess.stderr.on("data", (chunk) => {
        stderrLog += chunk.toString();
      });

      await waitForServerReady(serverProcess);
    }

    const ownerLogin = await request("POST", "/api/login", {
      username: OWNER_USERNAME,
      password: OWNER_PASSWORD
    });
    assert(ownerLogin.status === 200 && ownerLogin.payload.token, "Owner login failed");
    const ownerToken = ownerLogin.payload.token;

    const createAdmin = await request("POST", "/api/users/create", {
      username: adminUser,
      password: adminPass,
      role: "admin"
    }, ownerToken);
    assert(createAdmin.status === 201, "Owner could not create admin user");

    const createUser = await request("POST", "/api/users/create", {
      username: userUser,
      password: userPass,
      role: "user"
    }, ownerToken);
    assert(createUser.status === 201, "Owner could not create regular user");

    const createLock = await request("POST", "/api/users/create", {
      username: lockUser,
      password: userPass,
      role: "user"
    }, ownerToken);
    assert(createLock.status === 201, "Owner could not create lockout test user");

    const adminLogin = await request("POST", "/api/login", {
      username: adminUser,
      password: adminPass
    });
    assert(adminLogin.status === 200 && adminLogin.payload.token, "Admin login failed");

    const userLogin = await request("POST", "/api/login", {
      username: userUser,
      password: userPass
    });
    assert(userLogin.status === 200 && userLogin.payload.token, "User login failed");
    const userToken = userLogin.payload.token;

    const changePassword = await request("POST", "/api/users/change-password", {
      currentPassword: userPass,
      newPassword: userPass2,
      confirmPassword: userPass2
    }, userToken);
    assert(changePassword.status === 200, "User password change failed");

    const reloginChanged = await request("POST", "/api/login", {
      username: userUser,
      password: userPass2
    });
    assert(reloginChanged.status === 200, "User relogin after password change failed");

    const resetPassword = await request("POST", "/api/users/reset-password", {
      username: userUser,
      newPassword: userPassReset,
      confirmPassword: userPassReset
    }, ownerToken);
    assert(resetPassword.status === 200, "Owner password reset failed");

    const reloginReset = await request("POST", "/api/login", {
      username: userUser,
      password: userPassReset
    });
    assert(reloginReset.status === 200, "User relogin after reset failed");

    let lastLockStatus = 0;
    for (let i = 0; i < EXPECTED_MAX_ATTEMPTS + 1; i += 1) {
      const failed = await request("POST", "/api/login", {
        username: lockUser,
        password: "wrong-pass"
      });
      lastLockStatus = failed.status;
    }
    assert(lastLockStatus === 429, "Login lockout did not trigger at expected threshold");

    const idleLogin = await request("POST", "/api/login", {
      username: OWNER_USERNAME,
      password: OWNER_PASSWORD
    });
    assert(idleLogin.status === 200 && idleLogin.payload.token, "Idle-timeout login failed");

    await sleep(2600);
    const meAfterIdle = await request("GET", "/api/me", null, idleLogin.payload.token);
    assert(meAfterIdle.status === 401, "Idle session timeout was not enforced");

    const activityText = fs.existsSync(ACTIVITY_LOG_FILE)
      ? fs.readFileSync(ACTIVITY_LOG_FILE, "utf8")
      : "";
    const requiredActions = [
      "login_success",
      "login_failed",
      "login_locked",
      "user_created",
      "password_changed",
      "password_reset"
    ];

    const missingActions = requiredActions.filter((action) => !activityText.includes(`\"action\":\"${action}\"`));
    assert(missingActions.length === 0, `Missing activity log actions: ${missingActions.join(", ")}`);

    console.log("AUTH_SMOKE_TEST_PASS");
    console.log(JSON.stringify({ owner: "ok", admin: "ok", user: "ok", lockout: "ok", idleTimeout: "ok", logs: "ok" }));
    return 0;
  } catch (error) {
    console.error("AUTH_SMOKE_TEST_FAIL");
    console.error(error && error.stack ? error.stack : String(error));
    return 1;
  } finally {
    if (!USE_EXTERNAL_SERVER && serverProcess && serverProcess.exitCode === null) {
      serverProcess.kill();
      await sleep(250);
      if (serverProcess.exitCode === null) {
        serverProcess.kill("SIGKILL");
      }
    }

    restoreBackup(USERS_FILE, usersBackup);
    restoreBackup(ACTIVITY_LOG_FILE, activityBackup);
  }
}

run().then((code) => {
  process.exitCode = code;
});
