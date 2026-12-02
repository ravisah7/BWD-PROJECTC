const assert = require("node:assert/strict");
const test = require("node:test");
const { hashPassword, verifyPassword } = require("../../lib/auth/password.js");

test("passwords are stored as verifiable salted hashes, not plain text", async function() {
    const password = "local-test-password";
    const credentials = await hashPassword(password);
    const user = Object.assign({}, credentials);

    assert.notEqual(credentials.passwordHash, password);
    assert.equal(credentials.passwordSalt.length > 0, true);
    assert.equal(await verifyPassword(password, user), true);
    assert.equal(await verifyPassword("wrong-password", user), false);
});
