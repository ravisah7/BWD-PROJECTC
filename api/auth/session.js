const { getSessionFromRequest } = require("../../lib/auth/session-cookie.js");

module.exports = function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    if (req.method !== "GET") {
        res.setHeader("Allow", "GET");
        return res.status(405).json({ error: "Only GET requests are supported." });
    }

    const user = getSessionFromRequest(req);
    return res.status(200).json({ authenticated: Boolean(user), user: user });
};
