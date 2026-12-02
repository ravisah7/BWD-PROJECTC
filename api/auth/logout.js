const {
    clearOtpChallengeCookie,
    clearRegistrationVerificationCookie,
    clearSessionCookie
} = require("../../lib/auth/session-cookie.js");

module.exports = function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "Only POST requests are supported." });
    }

    res.setHeader("Set-Cookie", [
        clearSessionCookie(),
        clearOtpChallengeCookie(),
        clearRegistrationVerificationCookie()
    ]);
    return res.status(200).json({ authenticated: false });
};
