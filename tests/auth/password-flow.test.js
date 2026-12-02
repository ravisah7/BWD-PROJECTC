const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const test = require("node:test");
const nodemailer = require("nodemailer");
const userStore = require("../../lib/auth/user-store.js");
const { createUserStore } = userStore;
const sendCode = require("../../api/auth/send-code.js");
const verifyCode = require("../../api/auth/verify-code.js");
const register = require("../../api/auth/register.js");
const login = require("../../api/auth/login.js");
const logout = require("../../api/auth/logout.js");
const { createOtpChallengeToken } = require("../../lib/auth/session-cookie.js");

function createResponse() {
    return {
        headers: {},
        statusCode: 200,
        body: null,
        setHeader: function(name, value) {
            this.headers[name] = value;
        },
        status: function(statusCode) {
            this.statusCode = statusCode;
            return this;
        },
        json: function(body) {
            this.body = body;
            return this;
        }
    };
}

test("Gmail verification creates a password account that can sign in", async function(t) {
    const directory = await fs.mkdtemp(path.join(os.tmpdir(), "hostel-dekho-flow-"));
    const originalCreateTransport = nodemailer.createTransport;
    const originalStore = {
        createUser: userStore.createUser,
        findUser: userStore.findUser,
        isAccountStoreAvailable: userStore.isAccountStoreAvailable,
        reserveOtpRequest: userStore.reserveOtpRequest
    };
    const smtpKeys = [
        "SMTP_HOST",
        "SMTP_PORT",
        "SMTP_SECURE",
        "SMTP_USER",
        "SMTP_PASS",
        "SMTP_FROM"
    ];
    const originalEnvironment = {};
    smtpKeys.forEach(function(key) {
        originalEnvironment[key] = process.env[key];
    });

    let testStore;
    t.after(async function() {
        nodemailer.createTransport = originalCreateTransport;
        Object.assign(userStore, originalStore);
        if (testStore) {
            testStore.close();
        }
        smtpKeys.forEach(function(key) {
            if (originalEnvironment[key] === undefined) {
                delete process.env[key];
            } else {
                process.env[key] = originalEnvironment[key];
            }
        });
        await fs.rm(directory, { recursive: true, force: true });
    });

    testStore = createUserStore(path.join(directory, "hostel-dekho.db"));
    userStore.createUser = testStore.createUser;
    userStore.findUser = testStore.findUser;
    userStore.isAccountStoreAvailable = function() {
        return true;
    };
    userStore.reserveOtpRequest = testStore.reserveOtpRequest;
    process.env.SMTP_HOST = "smtp.gmail.com";
    process.env.SMTP_PORT = "465";
    process.env.SMTP_SECURE = "true";
    process.env.SMTP_USER = "sender@gmail.com";
    process.env.SMTP_PASS = "test-app-password";
    process.env.SMTP_FROM = "sender@gmail.com";

    let verificationCode;
    nodemailer.createTransport = function() {
        return {
            sendMail: async function(message) {
                verificationCode = message.text.match(/\b[0-9]{6}\b/)[0];
            }
        };
    };

    const email = "student-" + Date.now() + "@gmail.com";
    const sendResponse = createResponse();
    await sendCode({
        method: "POST",
        headers: {},
        body: {
            email: email,
            name: "Student",
            phone: "1234567890",
            mode: "register"
        }
    }, sendResponse);
    assert.equal(sendResponse.statusCode, 200);
    assert.match(verificationCode, /^[0-9]{6}$/);

    const otpCookie = sendResponse.headers["Set-Cookie"].split(";")[0];
    const verifyResponse = createResponse();
    await verifyCode({
        method: "POST",
        headers: { cookie: otpCookie },
        body: { code: verificationCode }
    }, verifyResponse);
    assert.equal(verifyResponse.statusCode, 200);
    assert.equal(verifyResponse.body.registrationVerified, true);

    const registrationCookies = verifyResponse.headers["Set-Cookie"];
    const registerResponse = createResponse();
    await register({
        method: "POST",
        headers: { cookie: registrationCookies[0].split(";")[0] },
        body: {
            email: email,
            password: "student-password-123",
            remember: true
        }
    }, registerResponse);
    assert.equal(registerResponse.statusCode, 201);

    const loginResponse = createResponse();
    await login({
        method: "POST",
        headers: {},
        body: {
            email: email,
            password: "student-password-123",
            remember: false
        }
    }, loginResponse);
    assert.equal(loginResponse.statusCode, 200);
    assert.equal(loginResponse.body.user.email, email);

    const wrongPasswordResponse = createResponse();
    await login({
        method: "POST",
        headers: {},
        body: { email: email, password: "not-the-password" }
    }, wrongPasswordResponse);
    assert.equal(wrongPasswordResponse.statusCode, 401);

    const otpEmail = "otp-" + Date.now() + "@gmail.com";
    await userStore.createUser({
        email: otpEmail,
        name: "OTP Student",
        phone: "1234567890",
        createdAt: new Date().toISOString(),
        passwordSalt: "unused",
        passwordHash: "unused"
    });
    const otpSendResponse = createResponse();
    await sendCode({
        method: "POST",
        headers: {},
        body: { email: otpEmail, mode: "login" }
    }, otpSendResponse);
    assert.equal(otpSendResponse.statusCode, 200);
    const loginOtpCookie = otpSendResponse.headers["Set-Cookie"].split(";")[0];
    const otpVerifyResponse = createResponse();
    await verifyCode({
        method: "POST",
        headers: { cookie: loginOtpCookie },
        body: { code: verificationCode }
    }, otpVerifyResponse);
    assert.equal(otpVerifyResponse.statusCode, 200);
    assert.equal(otpVerifyResponse.body.user.email, otpEmail);
    assert.equal(otpVerifyResponse.body.user.name, "OTP Student");

    const missingAccountResponse = createResponse();
    await sendCode({
        method: "POST",
        headers: {},
        body: { email: "missing-" + Date.now() + "@gmail.com", mode: "login" }
    }, missingAccountResponse);
    assert.equal(missingAccountResponse.statusCode, 404);

    const missingEmail = "missing-" + Date.now() + "@gmail.com";
    const missingChallenge = createOtpChallengeToken({
        email: missingEmail,
        name: "",
        mode: "login"
    }, "123456");
    const missingVerifyResponse = createResponse();
    await verifyCode({
        method: "POST",
        headers: { cookie: "hostel_dekho_otp=" + encodeURIComponent(missingChallenge) },
        body: { code: "123456" }
    }, missingVerifyResponse);
    assert.equal(missingVerifyResponse.statusCode, 401);

    const logoutResponse = createResponse();
    logout({
        method: "POST",
        headers: {},
        body: {}
    }, logoutResponse);
    assert.equal(logoutResponse.statusCode, 200);
    assert.equal(logoutResponse.body.authenticated, false);
    assert.equal(
        logoutResponse.headers["Set-Cookie"].some(function(cookie) {
            return cookie.startsWith("hostel_dekho_session=;") &&
                cookie.includes("Max-Age=0");
        }),
        true
    );
});
