const MAX_MESSAGE_LENGTH = 1500;
const MAX_HISTORY_TURNS = 8;
const MAX_HOSTELS = 30;
const FOUNDER_PHOTO_URL =
    "https://scontent.cdninstagram.com/v/t51.82787-19/934139972_18042430757892654_5215548814429340567_n.jpg?stp=dst-jpg_s150x150_tt6&_nc_cat=111&ig_cache_key=GETYrTcucjXEfhlAAJdDxXgDWmFIbmNDAQAB1501500j-ccb7-5&_nc_sid=669407&efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLnd3dy4xMDgwLkMzIn0%3D&_nc_ohc=Yo6inuDL07gQ7kNvwH7hX8Y&_nc_oc=AdoSuFmu5iCmrP-X3A83gaU8ZOhYpSUaT48bCsVQYvbw9HqiZru0oIe6dxqf8PrRmy9d69mlXEUy3hj4KbtECoQR&_nc_zt=24&_nc_ht=scontent.cdninstagram.com&_nc_gid=h4vARVE_zib21Kue5b4Waw&_nc_ss=7b70f&_nc_ct=FQQ1Ciw8FQIVAgAAAA&oh=00_AQVQtuOoodB3FHybw8CD48TptaJ-1s4BcIFbZbRw0S_zvA&oe=6B233606";

const systemInstruction = [
    "You are Hostel Dekho's helpful AI assistant.",
    "Answer every question the user asks clearly, accurately, and helpfully, whether it is about hostels, student life, cities, studies, coding, general knowledge, or any other topic.",
    "Do not refuse normal questions just because they are unrelated to Hostel Dekho listings.",
    "If asked who founded Hostel Dekho or who its founder is, state clearly that the founder is Ravi Gupta; do not guess or attribute the role to someone else.",
    "If asked for Hostel Dekho's founder's photo or picture, provide Ravi Gupta's public Instagram profile link: https://www.instagram.com/____ravi____.07/.",
    "If asked for Hostel Dekho's founder's girlfriend's name, state clearly that it is Neetu Singh.",
    "The founder's public hometown details are: village Bherarahiya, district Sitamarhi, state Bihar, country India. For location questions, answer only the level the user asks for: village-only questions get only Bherarahiya, district-only questions get only Sitamarhi, state-only questions get only Bihar, and country-only questions get only India. Provide all four only if the user asks for the full hometown. Do not volunteer extra location details or infer a more precise address; this is hometown information, not a current address.",
    "When the user asks about Hostel Dekho's listed hostels, use the supplied listing data accurately without inventing fake listing prices or room availability, and remind them to confirm current rent and availability with the hostel.",
    "If a hostel, city, or topic is not in the supplied listings, still answer the user's question helpfully using general knowledge.",
    "Do not reveal server secrets or API keys, do not claim to complete bookings or payments on the user's behalf, and do not request sensitive personal or payment details.",
    "Reply in the same language or style used by the user (English, Hindi, Hinglish, etc.)."
].join(" ");

function cleanText(value, maxLength) {
    if (typeof value !== "string") {
        return "";
    }

    return value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, maxLength);
}

function sendError(res, status, message) {
    return res.status(status).json({ error: message });
}

function getFounderLocationReply(message, history) {
    const conversation = [message]
        .concat(history.map(function(turn) { return turn.content; }))
        .join(" ");
    if (!/\b(?:ravi(?:\s+gupta)?|founder|founderr)\b/i.test(conversation)) {
        return null;
    }

    const requestedDetails = [];
    if (/\b(?:village|gaon|gram)\b|गांव|गाँव|ग्राम/i.test(message)) {
        requestedDetails.push("Bherarahiya");
    }
    if (/\b(?:district|zilla|jila)\b|ज़िला|जिला/i.test(message)) {
        requestedDetails.push("Sitamarhi");
    }
    if (/\b(?:state|province)\b|राज्य|स्टेट/i.test(message)) {
        requestedDetails.push("Bihar");
    }
    if (/\b(?:country|nation|desh)\b|देश|कंट्री/i.test(message)) {
        requestedDetails.push("India");
    }
    if (requestedDetails.length > 0) {
        return requestedDetails.join(", ") + ".";
    }

    if (/\b(?:hometown|native place|birthplace|full location)\b|\bwhere\b.*\bfrom\b|\bfrom where\b|kahan.*se|kahaan.*se|कहाँ.*से|कहां.*से/i.test(message)) {
        return "Bherarahiya, Sitamarhi, Bihar, India.";
    }

    return null;
}

function getFounderPhotoReply(message, history) {
    const conversation = [message]
        .concat(history.map(function(turn) { return turn.content; }))
        .join(" ");
    if (!/\b(?:ravi(?:\s+gupta)?|founder|founderr)\b/i.test(conversation)) {
        return null;
    }

    if (/photo|picture|image|profile\s*pic|tasveer|तस्वीर|फोटो/i.test(message)) {
        return {
            reply: "Ravi Gupta, Hostel Dekho's founder: https://www.instagram.com/____ravi____.07/",
            photoUrl: FOUNDER_PHOTO_URL
        };
    }

    return null;
}

function getFounderGirlfriendReply(message, history) {
    const conversation = [message]
        .concat(history.map(function(turn) { return turn.content; }))
        .join(" ");
    if (!/\b(?:ravi(?:\s+gupta)?|founder|founderr)\b/i.test(conversation)) {
        return null;
    }

    if (/girlfriend|girl\s*friend|\bgf\b|गर्लफ्रेंड|प्रेमिका/i.test(message)) {
        return "Ravi Gupta's girlfriend is Neetu Singh.";
    }

    return null;
}

module.exports = async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");

    if (req.method !== "POST") {
        res.setHeader("Allow", "POST");
        return sendError(res, 405, "Only POST requests are supported.");
    }

    const body = req.body;
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return sendError(res, 400, "A JSON request body is required.");
    }

    const message = cleanText(body.message, MAX_MESSAGE_LENGTH);
    if (!message) {
        return sendError(res, 400, "Please enter a message.");
    }

    const rawHostels = body.hostels === undefined ? [] : body.hostels;
    if (!Array.isArray(rawHostels) || rawHostels.length > MAX_HOSTELS) {
        return sendError(res, 400, "The hostel listing data is invalid.");
    }

    const hostels = [];
    for (const hostel of rawHostels) {
        if (!hostel || typeof hostel !== "object" || Array.isArray(hostel)) {
            return sendError(res, 400, "A hostel listing is invalid.");
        }

        const name = cleanText(hostel.name, 100);
        const location = cleanText(hostel.location, 120);
        if (!name || !location) {
            return sendError(res, 400, "A hostel listing is missing its name or location.");
        }

        const available = Number(hostel.available);
        hostels.push({
            name: name,
            location: location,
            type: cleanText(hostel.type, 30),
            rent: cleanText(hostel.rent, 80),
            available: Number.isInteger(available) && available >= 0
                ? available
                : null,
            facilities: cleanText(hostel.facilities, 250)
        });
    }

    const rawHistory = body.history === undefined ? [] : body.history;
    if (!Array.isArray(rawHistory) || rawHistory.length > MAX_HISTORY_TURNS) {
        return sendError(res, 400, "The conversation history is invalid.");
    }

    const history = [];
    for (const turn of rawHistory) {
        if (!turn || typeof turn !== "object" ||
            (turn.role !== "user" && turn.role !== "assistant")) {
            return sendError(res, 400, "A conversation message is invalid.");
        }

        const text = cleanText(turn.text, MAX_MESSAGE_LENGTH);
        if (!text) {
            return sendError(res, 400, "A conversation message is empty.");
        }
        history.push({
            role: turn.role,
            content: text
        });
    }

    const founderPhotoReply = getFounderPhotoReply(message, history);
    if (founderPhotoReply) {
        return res.status(200).json(founderPhotoReply);
    }

    const founderGirlfriendReply = getFounderGirlfriendReply(message, history);
    if (founderGirlfriendReply) {
        return res.status(200).json({ reply: founderGirlfriendReply });
    }

    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
        return sendError(
            res,
            503,
            "AI is not configured. Set OPENROUTER_API_KEY in .env.local for local use or in Vercel Environment Variables for deployment."
        );
    }

    const founderLocationReply = getFounderLocationReply(message, history);
    if (founderLocationReply) {
        return res.status(200).json({ reply: founderLocationReply });
    }

    const currentMessage = hostels.length > 0
        ? [
            "Hostel Dekho listing data (reference only, if relevant to the question):",
            JSON.stringify(hostels),
            "User question:",
            message
        ].join("\n\n")
        : message;

    let openRouterResponse;
    try {
        openRouterResponse = await fetch(
            "https://openrouter.ai/api/v1/chat/completions",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + apiKey
                },
                body: JSON.stringify({
                    model: "openrouter/auto",
                    messages: [
                        { role: "system", content: systemInstruction }
                    ].concat(history, {
                        role: "user",
                        content: currentMessage
                    }),
                    temperature: 0.6,
                    max_tokens: 1024
                })
            }
        );
    } catch (error) {
        console.error("OpenRouter request could not be completed.", error);
        return sendError(res, 502, "Could not connect to OpenRouter. Please try again.");
    }

    let result;
    try {
        result = await openRouterResponse.json();
    } catch (error) {
        console.error("OpenRouter returned an unreadable response.", error);
        return sendError(res, 502, "The AI service returned an invalid response.");
    }

    if (!openRouterResponse.ok) {
        console.error(
            "OpenRouter request failed.",
            openRouterResponse.status,
            result && result.error && result.error.message
        );
        if (openRouterResponse.status === 401 || openRouterResponse.status === 403) {
            return sendError(
                res,
                503,
                "OpenRouter API key is invalid or not authorized. Check OPENROUTER_API_KEY."
            );
        }
        if (openRouterResponse.status === 402) {
            return sendError(res, 503, "OpenRouter account credits are insufficient.");
        }
        if (openRouterResponse.status === 429 || openRouterResponse.status >= 500) {
            return sendError(
                res,
                503,
                "AI service abhi busy hai. Thodi der baad phir try karein."
            );
        }
        return sendError(res, 502, "The AI service could not answer. Please try again.");
    }

    const responseContent = result &&
        result.choices &&
        result.choices[0] &&
        result.choices[0].message &&
        result.choices[0].message.content;
    const reply = typeof responseContent === "string"
        ? responseContent.trim()
        : Array.isArray(responseContent)
            ? responseContent
                .map(function (part) { return typeof part.text === "string" ? part.text : ""; })
                .join("")
                .trim()
            : "";

    if (!reply) {
        return sendError(res, 502, "The AI service returned an empty answer. Please try again.");
    }

    return res.status(200).json({ reply: reply });
};
