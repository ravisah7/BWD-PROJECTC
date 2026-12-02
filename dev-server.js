const fs = require("node:fs/promises");
const http = require("node:http");
const path = require("node:path");

const root = __dirname;
const maxRequestBytes = 64 * 1024;
const staticFiles = new Map([
    ["/", ["index.html", "text/html; charset=utf-8"]],
    ["/index.html", ["index.html", "text/html; charset=utf-8"]],
    ["/login.html", ["login.html", "text/html; charset=utf-8"]],
    ["/menu.html", ["menu.html", "text/html; charset=utf-8"]],
    ["/hostel-menus.js", ["hostel-menus.js", "text/javascript; charset=utf-8"]],
    ["/script.js", ["script.js", "text/javascript; charset=utf-8"]],
    ["/style.css", ["style.css", "text/css; charset=utf-8"]]
]);

for (const envFile of [".env.local", ".env"]) {
    try {
        process.loadEnvFile(path.join(root, envFile));
    } catch (error) {
        if (error.code !== "ENOENT") {
            throw error;
        }
    }
}

const hostelAssistant = require(path.join(root, "api", "hostel-assistant.js"));
const authHandlers = {
    "/api/auth/send-code": require(path.join(root, "api", "auth", "send-code.js")),
    "/api/auth/verify-code": require(path.join(root, "api", "auth", "verify-code.js")),
    "/api/auth/register": require(path.join(root, "api", "auth", "register.js")),
    "/api/auth/login": require(path.join(root, "api", "auth", "login.js")),
    "/api/auth/session": require(path.join(root, "api", "auth", "session.js")),
    "/api/auth/logout": require(path.join(root, "api", "auth", "logout.js"))
};

function sendJson(res, status, body) {
    res.writeHead(status, {
        "Cache-Control": "no-store",
        "Content-Type": "application/json; charset=utf-8",
        "X-Content-Type-Options": "nosniff"
    });
    res.end(JSON.stringify(body));
}

async function readJsonBody(req) {
    let requestBody = "";
    let size = 0;

    for await (const chunk of req) {
        size += chunk.length;
        if (size > maxRequestBytes) {
            const error = new Error("Request body is too large.");
            error.statusCode = 413;
            throw error;
        }
        requestBody += chunk.toString("utf8");
    }

    if (requestBody.trim() === "") {
        return {};
    }

    try {
        return JSON.parse(requestBody);
    } catch (error) {
        const parseError = new Error("Request body must be valid JSON.");
        parseError.statusCode = 400;
        throw parseError;
    }
}

async function serveAssistant(req, res) {
    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        sendJson(res, 405, { error: "Only POST requests are supported." });
        return;
    }

    try {
        req.body = await readJsonBody(req);
    } catch (error) {
        sendJson(res, error.statusCode || 400, { error: error.message });
        return;
    }

    let statusCode = 200;
    const responseHeaders = {};
    let responseSent = false;
    const vercelResponse = {
        setHeader: function(name, value) {
            responseHeaders[name] = value;
        },
        status: function(status) {
            statusCode = status;
            return this;
        },
        json: function(body) {
            if (!responseSent) {
                responseSent = true;
                res.writeHead(statusCode, Object.assign(
                    {
                        "Content-Type": "application/json; charset=utf-8",
                        "X-Content-Type-Options": "nosniff"
                    },
                    responseHeaders
                ));
                res.end(JSON.stringify(body));
            }
            return this;
        }
    };

    try {
        await hostelAssistant(req, vercelResponse);
    } catch (error) {
        console.error("Local AI API request failed.", error);
        if (!responseSent) {
            sendJson(res, 500, { error: "The local AI API encountered an error." });
        }
    }
}

async function serveApiHandler(req, res, handler) {
    if (req.method === "POST") {
        try {
            req.body = await readJsonBody(req);
        } catch (error) {
            sendJson(res, error.statusCode || 400, { error: error.message });
            return;
        }
    }

    let statusCode = 200;
    const responseHeaders = {};
    let responseSent = false;
    const apiResponse = {
        setHeader: function(name, value) {
            responseHeaders[name] = value;
        },
        status: function(status) {
            statusCode = status;
            return this;
        },
        json: function(body) {
            if (!responseSent) {
                responseSent = true;
                res.writeHead(statusCode, Object.assign(
                    {
                        "Content-Type": "application/json; charset=utf-8",
                        "X-Content-Type-Options": "nosniff"
                    },
                    responseHeaders
                ));
                res.end(JSON.stringify(body));
            }
            return this;
        }
    };

    try {
        await handler(req, apiResponse);
    } catch (error) {
        console.error("Local authentication API request failed.", error);
        if (!responseSent) {
            sendJson(res, 500, { error: "The authentication service encountered an error." });
        }
    }
}

const server = http.createServer(async function(req, res) {
    const requestUrl = new URL(req.url, "http://localhost");
    if (requestUrl.pathname === "/api/hostel-assistant") {
        await serveAssistant(req, res);
        return;
    }
    if (authHandlers[requestUrl.pathname]) {
        await serveApiHandler(req, res, authHandlers[requestUrl.pathname]);
        return;
    }

    const file = staticFiles.get(requestUrl.pathname);
    if (!file || req.method !== "GET") {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not found");
        return;
    }

    try {
        const content = await fs.readFile(path.join(root, file[0]));
        res.writeHead(200, {
            "Cache-Control": "no-store",
            "Content-Type": file[1],
            "X-Content-Type-Options": "nosniff"
        });
        res.end(content);
    } catch (error) {
        console.error("Could not serve a local website file.", error);
        res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Could not load the website file.");
    }
});

const port = Number(process.env.PORT) || 3000;
server.listen(port, "127.0.0.1", function() {
    console.log("Hostel Dekho local server: http://127.0.0.1:" + port);
    if (!process.env.OPENROUTER_API_KEY) {
        console.warn("OPENROUTER_API_KEY is not set; the AI endpoint will return a configuration error.");
    }
});
