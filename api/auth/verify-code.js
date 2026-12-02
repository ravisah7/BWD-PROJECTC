const {
    clearOtpChallengeCookie,
    createSessionToken,
    createRegistrationVerificationToken,
    getOtpChallengeFromRequest,
    incrementOtpAttempts,
    matchesOtp,
    otpChallengeCookie,
    registrationVerificationCookie,
    sessionCookie
} = require("../../lib/auth/session-cookie.js");
const userStore = require("../../lib/auth/user-store.js");

module.exports = async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "Only POST requests are supported." });
    }

    const challenge = getOtpChallengeFromRequest(req);
    if (!challenge) {
        res.setHeader("Set-Cookie", clearOtpChallengeCookie());
        return res.status(400).json({
            error: "Your code expired. Request a new verification code."
        });
    }

    const code = req.body && req.body.code;
    if (typeof code !== "string" || !/^[0-9]{6}$/.test(code)) {
        return res.status(400).json({ error: "Enter the 6-digit code from your email." });
    }

    if (!matchesOtp(challenge, code)) {
        const attempts = challenge.attempts + 1;
        if (attempts >= 5) {
            res.setHeader("Set-Cookie", clearOtpChallengeCookie());
            return res.status(429).json({
                error: "Too many incorrect codes. Request a new code and try again."
            });
        }
        res.setHeader("Set-Cookie", otpChallengeCookie(
            incrementOtpAttempts(challenge)
        ));
        return res.status(401).json({ error: "That code is incorrect. Try again." });
    }

    if (challenge.mode === "register") {
        const verification = createRegistrationVerificationToken({
            email: challenge.email,
            name: challenge.name,
            phone: challenge.phone
        });
        res.setHeader("Set-Cookie", [
            registrationVerificationCookie(verification),
            clearOtpChallengeCookie()
        ]);
        return res.status(200).json({ registrationVerified: true });
    }

    let account;
    try {
        account = await userStore.findUser(challenge.email);
    } catch (error) {
        console.error("Could not read the account store while verifying sign-in.", error);
        return res.status(503).json({
            error: "Sign-in is temporarily unavailable. Please try again later."
        });
    }
    if (!account) {
        res.setHeader("Set-Cookie", clearOtpChallengeCookie());
        return res.status(401).json({
            error: "No account exists for this Gmail. Create an account first."
        });
    }

    const user = { email: account.email, name: account.name };
    const remember = Boolean(req.body.remember);
    const token = createSessionToken(user, remember);
    const maxAge = remember ? 60 * 60 * 24 * 30 : undefined;
    res.setHeader("Set-Cookie", [
        sessionCookie(token, maxAge),
        clearOtpChallengeCookie()
    ]);
    return res.status(200).json({
        authenticated: true,
        user: user
    });
};
