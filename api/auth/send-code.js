const crypto = require("node:crypto");
const nodemailer = require("nodemailer");
const {
    createOtpChallengeToken,
    otpChallengeCookie
} = require("../../lib/auth/session-cookie.js");
const userStore = require("../../lib/auth/user-store.js");

function cleanText(value, maxLength) {
    return typeof value === "string"
        ? value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, maxLength)
        : "";
}

function isValidGmail(email) {
    return /^[a-z0-9](?:[a-z0-9._+-]*[a-z0-9])?@gmail\.com$/i.test(email) &&
        !email.split("@")[0].includes("..");
}

function getSmtpConfig() {
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS
        ? process.env.SMTP_PASS.replace(/\s/g, "")
        : "";
    const from = process.env.SMTP_FROM;
    if (!host || !Number.isInteger(port) || port < 1 || port > 65535 ||
        !user || !pass || !from) {
        return null;
    }
    return {
        host: host,
        port: port,
        secure: process.env.SMTP_SECURE === "true",
        auth: { user: user, pass: pass },
        from: from
    };
}

module.exports = async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "Only POST requests are supported." });
    }

    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return res.status(400).json({ error: "A JSON request body is required." });
    }

    const email = cleanText(body.email, 254).toLowerCase();
    const mode = body.mode;
    const name = cleanText(body.name, 80);
    const phone = cleanText(body.phone, 11);
    if (!isValidGmail(email)) {
        return res.status(400).json({
            error: "Enter a valid Gmail address; you will need access to its inbox."
        });
    }
    if (mode !== "register" && mode !== "login") {
        return res.status(400).json({ error: "Choose register or login." });
    }
    if (mode === "register" && (!name || !/^[0-9]{10}$/.test(phone))) {
        return res.status(400).json({
            error: "Enter your name and a 10-digit phone number to register."
        });
    }
    if (!userStore.isAccountStoreAvailable()) {
        return res.status(503).json({
            error: "Email sign-in is not configured. Connect a PostgreSQL database."
        });
    }

    let account;
    try {
        account = await userStore.findUser(email);
    } catch (error) {
        console.error("Could not read the account store.", error);
        return res.status(500).json({
            error: "Could not check the account right now. Please try again later."
        });
    }

    if (mode === "register") {
        if (account) {
            return res.status(409).json({
                error: "An account already exists for this Gmail. Sign in instead."
            });
        }
    } else {
        if (!account) {
            return res.status(404).json({
                error: "No account exists for this Gmail. Create an account first."
            });
        }
    }

    const smtp = getSmtpConfig();
    if (!smtp) {
        return res.status(503).json({
            error: "Email delivery is not configured. Add the SMTP settings to .env.local."
        });
    }

    let requestReserved;
    try {
        requestReserved = await userStore.reserveOtpRequest(email, Date.now());
    } catch (error) {
        console.error("Could not check the email verification request limit.", error);
        return res.status(503).json({
            error: "Email verification is temporarily unavailable. Please try again later."
        });
    }
    if (!requestReserved) {
        return res.status(429).json({
            error: "Please wait a minute between codes. A maximum of 5 codes can be sent in 15 minutes."
        });
    }

    const code = String(crypto.randomInt(100000, 1000000));
    const user = {
        email: email,
        name: mode === "login" ? account.name : name,
        phone: phone,
        mode: mode
    };
    const challenge = createOtpChallengeToken(user, code);
    const transporter = nodemailer.createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.secure,
        auth: { user: smtp.auth.user, pass: smtp.auth.pass }
    });

    try {
        await transporter.sendMail({
            from: smtp.from,
            to: email,
            subject: "Your Hostel Dekho verification code",
            text: [
                name ? "Hi " + name + "," : "Hello,",
                "",
                "Your Hostel Dekho verification code is: " + code,
                "",
                "This code expires in 5 minutes. If you did not request it, you can ignore this email."
            ].join("\n")
        });
    } catch (error) {
        console.error("Could not send a Hostel Dekho verification email.", error);
        return res.status(502).json({
            error: "We could not deliver the code. Check the email address and try again."
        });
    }

    res.setHeader("Set-Cookie", otpChallengeCookie(challenge));
    return res.status(200).json({
        message: "A verification code has been sent to your Gmail inbox."
    });
};
