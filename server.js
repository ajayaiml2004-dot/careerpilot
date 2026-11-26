import "dotenv/config";
import express from "express";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const MODEL = process.env.MODEL || "gemini-2.5-flash";
const FALLBACKS = (process.env.FALLBACK_MODELS || "")
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);
FALLBACKS.unshift(MODEL);

function callGemini(model, body) {
  return fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify(body),
    }
  );
}

app.post("/api/chat", async (req, res) => {
  const { system, messages } = req.body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "messages required" });
  }

  const body = {
    systemInstruction: system ? { parts: [{ text: system }] } : undefined,
    contents: messages.map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    })),
    generationConfig: { maxOutputTokens: 4096 },
  };

  let lastError = "Service busy, try again";
  for (const model of [...new Set(FALLBACKS)]) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const r = await callGemini(model, body);
        const data = await r.json();
        if (r.ok) {
          const text = (data.candidates?.[0]?.content?.parts || [])
            .map((p) => p.text || "")
            .join("\n");
          if (text) return res.json({ text });
          lastError = "Empty response";
          break;
        }
        lastError = data?.error?.message || "API error";
        if (r.status === 503 || r.status === 429) {
          await new Promise((s) => setTimeout(s, 1500));
          continue;
        }
        break;
      } catch (e) {
        lastError = e.message;
        break;
      }
    }
    console.log(`Model ${model} failed: ${lastError}`);
  }
  res.status(503).json({ error: lastError });
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API server running on http://localhost:${port}`));