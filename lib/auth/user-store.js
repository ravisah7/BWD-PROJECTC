const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

const otpRequestCooldownMs = 60 * 1000;
const otpRequestWindowMs = 15 * 60 * 1000;
const otpRequestLimit = 5;

function getDefaultDatabasePath() {
    if (process.env.SQLITE_DB_PATH) {
        return process.env.SQLITE_DB_PATH;
    }
    if (process.env.VERCEL || process.env.NODE_ENV === "production") {
        return path.join(os.tmpdir(), "hostel-dekho.db");
    }
    return path.join(__dirname, "..", "..", "hostel-dekho.db");
}

function isAccountStoreAvailable() {
    return true;
}

/**
 * Create a SQLite-backed store for user accounts and OTP rate limits.
 * @param {string} [databasePath] Path to the SQLite database file.
 */
function createUserStore(databasePath) {
    const resolvedPath = databasePath || getDefaultDatabasePath();
    let db = null;

    function getDatabase() {
        if (!db) {
            if (resolvedPath !== ":memory:") {
                fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
            }
            db = new DatabaseSync(resolvedPath);
            db.exec("PRAGMA busy_timeout = 5000;");
            db.exec(
                "CREATE TABLE IF NOT EXISTS hostel_dekho_users (" +
                "email TEXT PRIMARY KEY, " +
                "name TEXT NOT NULL, " +
                "phone TEXT NOT NULL DEFAULT '', " +
                "created_at TEXT NOT NULL, " +
                "password_salt TEXT NOT NULL, " +
                "password_hash TEXT NOT NULL" +
                ");" +
                "CREATE TABLE IF NOT EXISTS hostel_dekho_otp_limits (" +
                "email TEXT PRIMARY KEY, " +
                "window_started_at INTEGER NOT NULL, " +
                "last_sent_at INTEGER NOT NULL, " +
                "request_count INTEGER NOT NULL" +
                ");"
            );
        }
        return db;
    }

    async function findUser(email) {
        const database = getDatabase();
        const statement = database.prepare(
            "SELECT email, name, phone, created_at AS createdAt, " +
            "password_salt AS passwordSalt, password_hash AS passwordHash " +
            "FROM hostel_dekho_users WHERE email = ?"
        );
        return statement.get(email) || null;
    }

    async function createUser(user) {
        const database = getDatabase();
        const statement = database.prepare(
            "INSERT OR IGNORE INTO hostel_dekho_users " +
            "(email, name, phone, created_at, password_salt, password_hash) " +
            "VALUES (?, ?, ?, ?, ?, ?)"
        );
        const result = statement.run(
            user.email,
            user.name,
            user.phone || "",
            user.createdAt || new Date().toISOString(),
            user.passwordSalt,
            user.passwordHash
        );
        return result.changes === 1;
    }

    function reserveOtpRequest(email, now) {
        const database = getDatabase();
        const timestamp = Number.isFinite(now) ? now : Date.now();

        database.exec("BEGIN IMMEDIATE");
        try {
            const previous = database.prepare(
                "SELECT window_started_at, last_sent_at, request_count " +
                "FROM hostel_dekho_otp_limits WHERE email = ?"
            ).get(email);

            const windowExpired = !previous ||
                timestamp - previous.window_started_at >= otpRequestWindowMs;

            if (!windowExpired && (
                timestamp - previous.last_sent_at < otpRequestCooldownMs ||
                previous.request_count >= otpRequestLimit
            )) {
                database.exec("ROLLBACK");
                return false;
            }

            const windowStartedAt = windowExpired
                ? timestamp
                : previous.window_started_at;
            const requestCount = windowExpired
                ? 1
                : previous.request_count + 1;

            database.prepare(
                "INSERT INTO hostel_dekho_otp_limits " +
                "(email, window_started_at, last_sent_at, request_count) " +
                "VALUES (?, ?, ?, ?) " +
                "ON CONFLICT(email) DO UPDATE SET " +
                "window_started_at = excluded.window_started_at, " +
                "last_sent_at = excluded.last_sent_at, " +
                "request_count = excluded.request_count"
            ).run(email, windowStartedAt, timestamp, requestCount);

            database.exec("COMMIT");
            return true;
        } catch (error) {
            try {
                database.exec("ROLLBACK");
            } catch (rollbackError) {
                console.error("Could not roll back OTP rate-limit transaction.", rollbackError);
            }
            throw error;
        }
    }

    function close() {
        if (db) {
            db.close();
            db = null;
        }
    }

    return { close, createUser, findUser, reserveOtpRequest };
}

const defaultStore = createUserStore();

module.exports = {
    createUserStore,
    createUser: function(user) {
        return defaultStore.createUser(user);
    },
    findUser: function(email) {
        return defaultStore.findUser(email);
    },
    isAccountStoreAvailable,
    reserveOtpRequest: function(email, now) {
        return defaultStore.reserveOtpRequest(email, now);
    }
};
