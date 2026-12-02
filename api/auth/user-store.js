const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
const { Pool } = require("pg");

const defaultFilePath = path.join(__dirname, "..", "..", "data", "users.json");
const localStore = createUserStore(defaultFilePath);
let databasePool;
let schemaPromise;

function isAccountStoreAvailable() {
    return Boolean(process.env.DATABASE_URL) || process.env.NODE_ENV !== "production";
}

function createUserStore(filePath) {
    let writeQueue = Promise.resolve();

    async function readUsers() {
        let contents;
        try {
            contents = await fs.readFile(filePath, "utf8");
        } catch (error) {
            if (error.code === "ENOENT") {
                return [];
            }
            throw error;
        }

        const users = JSON.parse(contents);
        if (!Array.isArray(users) || users.some(function(user) {
            return !user || typeof user.email !== "string" ||
                typeof user.name !== "string";
        })) {
            throw new Error("The local account store has an invalid format.");
        }
        return users;
    }

    async function findUser(email) {
        const users = await readUsers();
        return users.find(function(user) {
            return user.email === email;
        }) || null;
    }

    function createUser(user) {
        const result = writeQueue.then(async function() {
            const users = await readUsers();
            if (users.some(function(existing) {
                return existing.email === user.email;
            })) {
                return false;
            }

            users.push(user);
            await fs.mkdir(path.dirname(filePath), { recursive: true });
            const temporaryPath = filePath + "." + process.pid + "." +
                crypto.randomBytes(8).toString("hex") + ".tmp";
            await fs.writeFile(temporaryPath, JSON.stringify(users, null, 2), {
                encoding: "utf8",
                flag: "wx",
                mode: 0o600
            });
            await fs.rename(temporaryPath, filePath);
            return true;
        });
        writeQueue = result.then(function() {}, function() {});
        return result;
    }

    return { createUser, findUser };
}

function getDatabasePool() {
    if (!databasePool) {
        databasePool = new Pool({
            connectionString: process.env.DATABASE_URL,
            max: 1,
            idleTimeoutMillis: 10000,
            connectionTimeoutMillis: 5000
        });
        databasePool.on("error", function(error) {
            console.error("Unexpected PostgreSQL connection error.", error);
        });
    }
    return databasePool;
}

async function ensureDatabaseSchema() {
    if (!schemaPromise) {
        schemaPromise = getDatabasePool().query(
            "CREATE TABLE IF NOT EXISTS hostel_dekho_users (" +
            "email TEXT PRIMARY KEY, " +
            "name TEXT NOT NULL, " +
            "phone TEXT NOT NULL, " +
            "created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP, " +
            "password_salt TEXT NOT NULL, " +
            "password_hash TEXT NOT NULL" +
            ")"
        ).catch(function(error) {
            schemaPromise = null;
            throw error;
        });
    }
    await schemaPromise;
}

async function findDatabaseUser(email) {
    await ensureDatabaseSchema();
    const result = await getDatabasePool().query(
        "SELECT email, name, phone, created_at AS \"createdAt\", " +
        "password_salt AS \"passwordSalt\", password_hash AS \"passwordHash\" " +
        "FROM hostel_dekho_users WHERE email = $1",
        [email]
    );
    return result.rows[0] || null;
}

async function createDatabaseUser(user) {
    await ensureDatabaseSchema();
    const result = await getDatabasePool().query(
        "INSERT INTO hostel_dekho_users " +
        "(email, name, phone, created_at, password_salt, password_hash) " +
        "VALUES ($1, $2, $3, $4, $5, $6) " +
        "ON CONFLICT (email) DO NOTHING RETURNING email",
        [
            user.email,
            user.name,
            user.phone,
            user.createdAt,
            user.passwordSalt,
            user.passwordHash
        ]
    );
    return result.rowCount === 1;
}

async function findUser(email) {
    return process.env.DATABASE_URL
        ? findDatabaseUser(email)
        : localStore.findUser(email);
}

async function createUser(user) {
    return process.env.DATABASE_URL
        ? createDatabaseUser(user)
        : localStore.createUser(user);
}

module.exports = {
    createUserStore,
    createUser,
    findUser,
    isAccountStoreAvailable
};
