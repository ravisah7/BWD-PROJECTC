const {
    clearRegistrationVerificationCookie,
    createSessionToken,
    getRegistrationVerificationFromRequest,
    sessionCookie
} = require("../../lib/auth/session-cookie.js");
const { hashPassword } = require("../../lib/auth/password.js");
const userStore = require("../../lib/auth/user-store.js");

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

    const verified = getRegistrationVerificationFromRequest(req);
    if (!verified) {
        return res.status(401).json({
            error: "Verify your Gmail with the code before creating the account."
        });
    }

    const body = req.body;
    const email = body && typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";
    const password = body && body.password;
    if (email !== verified.email || typeof password !== "string" ||
        password.length < 8 || password.length > 128) {
        return res.status(400).json({
            error: "Use the verified Gmail and a password between 8 and 128 characters."
        });
    }

    const passwordCredentials = await hashPassword(password);
    const user = {
        email: verified.email,
        name: verified.name,
        phone: verified.phone,
        createdAt: new Date().toISOString(),
        passwordSalt: passwordCredentials.passwordSalt,
        passwordHash: passwordCredentials.passwordHash
    };

    let created;
    try {
        created = await userStore.createUser(user);
    } catch (error) {
        console.error("Could not save an account.", error);
        return res.status(500).json({
            error: "The account could not be saved. Please try again later."
        });
    }
    if (!created) {
        return res.status(409).json({
            error: "An account already exists for this Gmail. Sign in instead."
        });
    }

    const sessionUser = { email: user.email, name: user.name };
    const remember = Boolean(body.remember);
    const token = createSessionToken(sessionUser, remember);
    const maxAge = remember ? 60 * 60 * 24 * 30 : undefined;
    res.setHeader("Set-Cookie", [
        sessionCookie(token, maxAge),
        clearRegistrationVerificationCookie()
    ]);
    return res.status(201).json({
        authenticated: true,
        user: sessionUser
    });
};
