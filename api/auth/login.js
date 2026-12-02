const {
    createSessionToken,
    sessionCookie
} = require("../../lib/auth/session-cookie.js");
const { verifyPassword } = require("../../lib/auth/password.js");
const userStore = require("../../lib/auth/user-store.js");

const dummyUser = {
    passwordSalt: Buffer.alloc(16, 1).toString("base64url"),
    passwordHash: Buffer.alloc(64).toString("base64url")
};

function isValidGmail(email) {
    return /^[a-z0-9](?:[a-z0-9._+-]*[a-z0-9])?@gmail\.com$/i.test(email) &&
        !email.split("@")[0].includes("..");
}

module.exports = async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "Only POST requests are supported." });
    }
    if (!userStore.isAccountStoreAvailable()) {
        return res.status(503).json({
            error: "Password accounts are not configured. Connect a PostgreSQL database."
        });
    }

    const body = req.body;
    const email = body && typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";
    const password = body && body.password;
    if (!isValidGmail(email) || typeof password !== "string" ||
        password.length < 1 || password.length > 128) {
        return res.status(400).json({
            error: "Enter your Gmail address and password."
        });
    }

    let user;
    try {
        user = await userStore.findUser(email);
    } catch (error) {
        console.error("Could not read the account store.", error);
        return res.status(500).json({
            error: "Could not check the account right now. Please try again later."
        });
    }

    const passwordMatches = await verifyPassword(password, user || dummyUser);
    if (!user || !passwordMatches) {
        return res.status(401).json({
            error: "Gmail or password is incorrect."
        });
    }

    const sessionUser = { email: user.email, name: user.name };
    const remember = Boolean(body.remember);
    const token = createSessionToken(sessionUser, remember);
    const maxAge = remember ? 60 * 60 * 24 * 30 : undefined;
    res.setHeader("Set-Cookie", sessionCookie(token, maxAge));
    return res.status(200).json({
        authenticated: true,
        user: sessionUser
    });
};
