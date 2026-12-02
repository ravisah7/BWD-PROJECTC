const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const { createUserStore, isAccountStoreAvailable } = require("../../lib/auth/user-store.js");

test("SQLite user store persists users and rejects duplicate email addresses", async function(t) {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), "hostel-dekho-auth-"));
    const dbPath = path.join(directory, "hostel-dekho.db");
    const store = createUserStore(dbPath);
    let reopenedStore;

    t.after(async function() {
        store.close();
        if (reopenedStore) {
            reopenedStore.close();
        }
        await fs.rm(directory, { recursive: true, force: true });
    });

    const user = {
        email: "student@gmail.com",
        name: "Student",
        passwordSalt: "random-salt",
        passwordHash: "derived-hash"
    };

    assert.equal(await store.createUser(user), true);
    reopenedStore = createUserStore(dbPath);
    const loadedUser = await reopenedStore.findUser(user.email);
    assert.equal(Boolean(loadedUser), true);
    assert.equal(loadedUser.email, user.email);
    assert.equal(loadedUser.name, user.name);
    assert.equal(await store.createUser(user), false);
});

test("OTP requests are cooled down and capped per address in SQLite", async function(t) {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), "hostel-dekho-otp-"));
    const store = createUserStore(path.join(directory, "hostel-dekho.db"));
    t.after(async function() {
        store.close();
        await fs.rm(directory, { recursive: true, force: true });
    });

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

test("SQLite account store works without external database credentials", function(t) {
    const originalNodeEnv = process.env.NODE_ENV;
    t.after(function() {
        if (originalNodeEnv === undefined) {
            delete process.env.NODE_ENV;
        } else {
            process.env.NODE_ENV = originalNodeEnv;
        }
    });

    process.env.NODE_ENV = "production";
    assert.equal(isAccountStoreAvailable(), true);
});
