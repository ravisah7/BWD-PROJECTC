const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createUserStore, isAccountStoreAvailable } = require("../../lib/auth/user-store.js");

test("local user store persists users and rejects duplicate email addresses", async function(t) {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), "hostel-dekho-auth-"));
    t.after(async function() {
        await fs.rm(directory, { recursive: true, force: true });
    });

    const filePath = path.join(directory, "users.json");
    const store = createUserStore(filePath);
    const user = {
        email: "student@gmail.com",
        name: "Student",
        passwordSalt: "random-salt",
        passwordHash: "derived-hash"
    };

    assert.equal(await store.createUser(user), true);
    assert.equal(await createUserStore(filePath).findUser(user.email).then(Boolean), true);
    assert.equal(await store.createUser(user), false);
    assert.equal((await fs.readFile(filePath, "utf8")).includes("local-test-password"), false);
});

test("OTP requests are cooled down and capped per address", async function(t) {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), "hostel-dekho-otp-"));
    t.after(async function() {
        await fs.rm(directory, { recursive: true, force: true });
    });

    const store = createUserStore(path.join(directory, "users.json"));
    const email = "student@gmail.com";
    const start = 1_000_000;

    assert.equal(store.reserveOtpRequest(email, start), true);
    assert.equal(store.reserveOtpRequest(email, start + 30_000), false);
    assert.equal(store.reserveOtpRequest(email, start + 60_000), true);
    assert.equal(store.reserveOtpRequest(email, start + 120_000), true);
    assert.equal(store.reserveOtpRequest(email, start + 180_000), true);
    assert.equal(store.reserveOtpRequest(email, start + 240_000), true);
    assert.equal(store.reserveOtpRequest(email, start + 300_000), false);
    assert.equal(store.reserveOtpRequest(email, start + 15 * 60_000), true);
});

test("production accounts require a PostgreSQL connection string", function(t) {
    const originalNodeEnv = process.env.NODE_ENV;
    const originalDatabaseUrl = process.env.DATABASE_URL;
    t.after(function() {
        if (originalNodeEnv === undefined) {
            delete process.env.NODE_ENV;
        } else {
            process.env.NODE_ENV = originalNodeEnv;
        }
        if (originalDatabaseUrl === undefined) {
            delete process.env.DATABASE_URL;
        } else {
            process.env.DATABASE_URL = originalDatabaseUrl;
        }
    });

    process.env.NODE_ENV = "production";
    delete process.env.DATABASE_URL;
    assert.equal(isAccountStoreAvailable(), false);
    process.env.DATABASE_URL = "postgresql://test.invalid/test";
    assert.equal(isAccountStoreAvailable(), true);
});
