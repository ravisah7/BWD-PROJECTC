const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 3;
const recentRequests = new Map();

function isRateLimited(req) {
    const forwardedFor = req.headers["x-forwarded-for"];
    const clientIp = typeof forwardedFor === "string"
        ? forwardedFor.split(",").pop().trim()
        : req.socket.remoteAddress || "unknown";
    const now = Date.now();
    const recent = (recentRequests.get(clientIp) || []).filter(function(timestamp) {
        return now - timestamp < RATE_LIMIT_WINDOW_MS;
    });

    if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
        recentRequests.set(clientIp, recent);
        return true;
    }

    recent.push(now);
    recentRequests.set(clientIp, recent);

    if (recentRequests.size > 1000) {
        recentRequests.forEach(function(timestamps, ip) {
            const activeTimestamps = timestamps.filter(function(timestamp) {
                return now - timestamp < RATE_LIMIT_WINDOW_MS;
            });
            if (activeTimestamps.length === 0) {
                recentRequests.delete(ip);
            } else {
                recentRequests.set(ip, activeTimestamps);
            }
        });
    }

    return false;
}

module.exports = async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return res.status(405).json({ error: "Method not allowed." });
    }

    const requiredVariables = [
        "WHATSAPP_ACCESS_TOKEN",
        "WHATSAPP_API_VERSION",
        "WHATSAPP_PHONE_NUMBER_ID",
        "WHATSAPP_RECIPIENT_NUMBER",
        "WHATSAPP_TEMPLATE_NAME",
        "WHATSAPP_TEMPLATE_LANGUAGE"
    ];
    const missingVariables = requiredVariables.filter(function(name) {
        return !process.env[name];
    });

    if (missingVariables.length > 0) {
        console.error("WhatsApp notification configuration is missing:", missingVariables);
        return res.status(503).json({
            error: "WhatsApp notifications are not configured yet."
        });
    }

    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return res.status(400).json({ error: "Invalid enquiry details." });
    }

    if (typeof body.website === "string" && body.website.trim() !== "") {
        return res.status(400).json({ error: "Invalid enquiry details." });
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!name || name.length > 100 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254 ||
        !message || message.length > 1000) {
        return res.status(400).json({ error: "Please check your enquiry details." });
    }

    const apiVersion = process.env.WHATSAPP_API_VERSION;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
    const recipient = process.env.WHATSAPP_RECIPIENT_NUMBER.replace(/\D/g, "");
    const templateName = process.env.WHATSAPP_TEMPLATE_NAME;
    const templateLanguage = process.env.WHATSAPP_TEMPLATE_LANGUAGE;

    if (!/^v\d+\.\d+$/.test(apiVersion) ||
        !/^\d+$/.test(phoneNumberId) ||
        !/^\d{8,15}$/.test(recipient) ||
        !/^[a-z0-9_]{1,512}$/.test(templateName) ||
        !/^[a-z]{2,3}(?:_[A-Z]{2})?$/.test(templateLanguage)) {
        console.error("WhatsApp notification configuration has an invalid value.");
        return res.status(503).json({
            error: "WhatsApp notifications are not configured correctly yet."
        });
    }

    if (isRateLimited(req)) {
        return res.status(429).json({
            error: "Too many enquiries. Please wait a minute and try again."
        });
    }

    const requestBody = {
        messaging_product: "whatsapp",
        recipient_type: "individual",
        to: recipient,
        type: "template",
        template: {
            name: templateName,
            language: { code: templateLanguage },
            components: [{
                type: "body",
                parameters: [name, email, message].map(function(value) {
                    return { type: "text", text: value };
                })
            }]
        }
    };

    let response;
    try {
        response = await fetch(
            "https://graph.facebook.com/" + apiVersion + "/" +
                phoneNumberId + "/messages",
            {
                method: "POST",
                headers: {
                    Authorization: "Bearer " + process.env.WHATSAPP_ACCESS_TOKEN,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestBody)
            }
        );
    } catch (error) {
        console.error("Could not reach WhatsApp Cloud API.", error);
        return res.status(502).json({
            error: "Could not reach WhatsApp. Please try again later."
        });
    }

    let result;
    try {
        result = await response.json();
    } catch (error) {
        console.error("WhatsApp Cloud API returned an unreadable response.", {
            status: response.status
        });
        return res.status(502).json({
            error: "WhatsApp could not process the enquiry. Please try again later."
        });
    }

    if (!response.ok) {
        console.error("WhatsApp Cloud API rejected the notification.", {
            status: response.status,
            code: result && result.error ? result.error.code : undefined
        });
        return res.status(502).json({
            error: "WhatsApp rejected the notification. Check the approved template and API setup."
        });
    }

    return res.status(200).json({ ok: true });
};
