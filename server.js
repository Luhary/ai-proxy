import express from "express";

const app = express();
app.use(express.json());

app.use((req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, x-api-key");
    if (req.method === "OPTIONS") {
        res.status(200).end();
        return;
    }
    next();
});

app.get("/", (req, res) => {
    res.json({ status: "ok" });
});

app.post("/api/chat", async (req, res) => {
    const authHeader = req.headers["authorization"];
    const xApiKey = req.headers["x-api-key"];
    const bodyApiKey = req.body && req.body.api_key;

    const apiKey = bodyApiKey || xApiKey || (authHeader && authHeader.replace("Bearer ", ""));

    if (!apiKey) {
        res.status(401).json({ error: "Missing API key" });
        return;
    }

    const bodyToSend = { ...req.body };
    delete bodyToSend.api_key;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + apiKey,
        },
        body: JSON.stringify(bodyToSend),
    });

    const data = await response.json();
    res.status(response.status).json(data);
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log("Server running on port " + port);
});
