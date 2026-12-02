const crypto = require("node:crypto");
const { promisify } = require("node:util");

const scrypt = promisify(crypto.scrypt);
const keyLength = 64;
const scryptOptions = {
    N: 16384,
    r: 8,
    p: 1,
    maxmem: 64 * 1024 * 1024
};

async function hashPassword(password) {
    const salt = crypto.randomBytes(16);
    const hash = await scrypt(password, salt, keyLength, scryptOptions);
    return {
        passwordSalt: salt.toString("base64url"),
        passwordHash: hash.toString("base64url")
    };
}

async function verifyPassword(password, user) {
    if (!user || typeof user.passwordSalt !== "string" ||
        typeof user.passwordHash !== "string") {
        return false;
    }

    let salt;
    let expected;
    try {
        salt = Buffer.from(user.passwordSalt, "base64url");
        expected = Buffer.from(user.passwordHash, "base64url");
    } catch (error) {
        return false;
    }
    if (salt.length !== 16 || expected.length !== keyLength) {
        return false;
    }

    const actual = await scrypt(password, salt, keyLength, scryptOptions);
    return crypto.timingSafeEqual(expected, actual);
}

module.exports = { hashPassword, verifyPassword };
