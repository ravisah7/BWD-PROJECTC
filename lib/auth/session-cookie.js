const crypto = require("node:crypto");

const cookieName = "hostel_dekho_session";
const otpCookieName = "hostel_dekho_otp";
const registrationCookieName = "hostel_dekho_registration";
let developmentSecret;

function getSecret() {
    const secret = process.env.AUTH_SESSION_SECRET;
    if (secret) {
        if (secret.length < 32) {
            throw new Error("AUTH_SESSION_SECRET must be at least 32 characters.");
        }
        return secret;
    }
    if (process.env.NODE_ENV === "production") {
        throw new Error("AUTH_SESSION_SECRET must be set to at least 32 characters.");
    }
    if (!developmentSecret) {
        developmentSecret = crypto.randomBytes(32).toString("base64url");
    }
    return developmentSecret;
}

function sign(value) {
    return crypto.createHmac("sha256", getSecret())
        .update(value)
        .digest("base64url");
}

function encodeSignedPayload(payload) {
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64url");
    return encodedPayload + "." + sign(encodedPayload);
}

function readSignedPayload(token) {
    if (typeof token !== "string") {
        return null;
    }

    const parts = token.split(".");
    if (parts.length !== 2) {
        return null;
    }

    try {
        const expected = Buffer.from(sign(parts[0]), "base64url");
        const received = Buffer.from(parts[1], "base64url");
        if (expected.length !== received.length ||
            !crypto.timingSafeEqual(expected, received)) {
            return null;
        }
        return JSON.parse(Buffer.from(parts[0], "base64url").toString("utf8"));
    } catch (error) {
        if (error.message.includes("AUTH_SESSION_SECRET")) {
            throw error;
        }
        return null;
    }
}

function getCookieValue(req, name) {
    const cookieHeader = req.headers && req.headers.cookie;
    if (typeof cookieHeader !== "string") {
        return null;
    }
    const cookie = cookieHeader.split(";").map(function(part) {
        return part.trim();
    }).find(function(part) {
        return part.startsWith(name + "=");
    });
    if (!cookie) {
        return null;
    }
    try {
        return decodeURIComponent(cookie.slice(name.length + 1));
    } catch (error) {
        return null;
    }
}

function createSessionToken(user, remember) {
    const now = Math.floor(Date.now() / 1000);
    return encodeSignedPayload({
        email: user.email,
        name: user.name,
        expiresAt: now + (remember ? 60 * 60 * 24 * 30 : 60 * 60 * 12)
    });
}

function getSessionFromRequest(req) {
    const payload = readSignedPayload(getCookieValue(req, cookieName));
    if (!payload || !payload.email || !Number.isInteger(payload.expiresAt) ||
        payload.expiresAt <= Math.floor(Date.now() / 1000)) {
        return null;
    }
    return { email: payload.email, name: payload.name || "" };
}

function createOtpChallengeToken(user, code) {
    const issuedAt = Math.floor(Date.now() / 1000);
    return encodeSignedPayload({
        email: user.email,
        name: user.name,
        phone: user.phone,
        mode: user.mode,
        issuedAt: issuedAt,
        expiresAt: issuedAt + 5 * 60,
        attempts: 0,
        codeHash: sign(user.email + ":" + code + ":" + issuedAt)
    });
}

function getOtpChallengeFromRequest(req) {
    const payload = readSignedPayload(getCookieValue(req, otpCookieName));
    if (!payload || !payload.email || !Number.isInteger(payload.issuedAt) ||
        !Number.isInteger(payload.expiresAt) ||
        payload.expiresAt <= Math.floor(Date.now() / 1000) ||
        !Number.isInteger(payload.attempts) || payload.attempts < 0 ||
        payload.attempts >= 5) {
        return null;
    }
    return payload;
}

function createRegistrationVerificationToken(user) {
    const now = Math.floor(Date.now() / 1000);
    return encodeSignedPayload({
        email: user.email,
        name: user.name || "",
        phone: user.phone || "",
        expiresAt: now + 5 * 60
    });
}

function getRegistrationVerificationFromRequest(req) {
    const payload = readSignedPayload(getCookieValue(req, registrationCookieName));
    if (!payload || !payload.email || !Number.isInteger(payload.expiresAt) ||
        payload.expiresAt <= Math.floor(Date.now() / 1000) ||
        typeof payload.name !== "string" || typeof payload.phone !== "string") {
        return null;
    }
    return payload;
}

function matchesOtp(challenge, code) {
    const expected = Buffer.from(
        sign(challenge.email + ":" + code + ":" + challenge.issuedAt),
        "base64url"
    );
    const received = Buffer.from(challenge.codeHash, "base64url");
    return expected.length === received.length &&
        crypto.timingSafeEqual(expected, received);
}

function incrementOtpAttempts(challenge) {
    return encodeSignedPayload(Object.assign({}, challenge, {
        attempts: challenge.attempts + 1
    }));
}

function sessionCookie(token, maxAge) {
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    const age = Number.isInteger(maxAge) ? "; Max-Age=" + maxAge : "";
    return cookieName + "=" + encodeURIComponent(token) +
        "; Path=/; HttpOnly; SameSite=Lax" + age + secure;
}

function otpChallengeCookie(token) {
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    return otpCookieName + "=" + encodeURIComponent(token) +
        "; Path=/; HttpOnly; SameSite=Lax; Max-Age=300" + secure;
}

function registrationVerificationCookie(token) {
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    return registrationCookieName + "=" + encodeURIComponent(token) +
        "; Path=/; HttpOnly; SameSite=Lax; Max-Age=300" + secure;
}

function clearSessionCookie() {
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    return cookieName + "=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT" + secure;
}

function clearRegistrationVerificationCookie() {
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    return registrationCookieName + "=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT" +
        secure;
}

function clearOtpChallengeCookie() {
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    return otpCookieName + "=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT" + secure;
}

module.exports = {
    clearOtpChallengeCookie,
    clearRegistrationVerificationCookie,
    clearSessionCookie,
    createOtpChallengeToken,
    createRegistrationVerificationToken,
    createSessionToken,
    getOtpChallengeFromRequest,
    getRegistrationVerificationFromRequest,
    getSessionFromRequest,
    incrementOtpAttempts,
    matchesOtp,
    otpChallengeCookie,
    registrationVerificationCookie,
    sessionCookie
};
