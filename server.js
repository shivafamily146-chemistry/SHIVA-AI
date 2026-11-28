import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT || 3000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const POLLINATIONS_API_KEY = process.env.POLLINATIONS_API_KEY;
const POLLINATIONS_TEXT_MODEL = process.env.POLLINATIONS_TEXT_MODEL;

app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});
app.use(express.json({ limit: "16kb" }));
app.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    mode: POLLINATIONS_API_KEY ? "pollinations-ai" : "basic-local-assistant",
    chatConfigured: Boolean(POLLINATIONS_API_KEY && POLLINATIONS_TEXT_MODEL),
    basicAssistantAvailable: true,
    imageConfigured: false,
    videoConfigured: false,
    visionConfigured: false,
    mediaUploadConfigured: false
  });
});

// Local fallback only; this is not a generative AI model.
function replyTo(message) {
  const q = message.trim();
  const lower = q.toLowerCase();
  if (/^(hi|hello|hey|namaste)\\b/.test(lower)) return "Hello! I am SHIVA Assistant. Telugu or English is okay.";
  if (/^(నమస్కారం|హాయ్|హలో)/.test(q)) return "నమస్కారం! నేను SHIVA Assistant. మీ ప్రశ్న అడగండి.";
  const arithmetic = q.match(/^\\s*(-?\\d+(?:\\.\\d+)?)\\s*([+*/%-])\\s*(-?\\d+(?:\\.\\d+)?)\\s*=?\\s*$/);
  if (arithmetic) {
    const a = Number(arithmetic[1]), op = arithmetic[2], b = Number(arithmetic[3]);
    if ((op === "/" || op === "%") && b === 0) return "Zeroతో భాగించలేము.";
    const result = op === "+" ? a + b : op === "-" ? a - b : op === "*" ? a * b : op === "/" ? a / b : a % b;
    return "Answer: " + String(result);
  }
  return "SHIVA AI chat is not connected yet. A parent or guardian needs to configure the AI provider key in the hosting settings.";
}

app.post("/api/chat", async (req, res) => {
  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 24) {
    return res.status(400).json({ error: "Send between 1 and 24 messages." });
  }
  const last = messages[messages.length - 1];
  if (!last || last.role !== "user" || typeof last.text !== "string" || !last.text.trim()) {
    return res.status(400).json({ error: "Invalid message." });
  }
  if (last.text.length > 2000) {
    return res.status(413).json({ error: "Message is too long. Keep it under 2,000 characters." });
  }

  if (!POLLINATIONS_API_KEY || !POLLINATIONS_TEXT_MODEL) {
    return res.json({ answer: replyTo(last.text), mode: "basic-local-assistant", configured: false });
  }

  const conversation = messages.slice(-20).map((item) => {
    if (!item || !["user", "assistant", "model"].includes(item.role) || typeof item.text !== "string") return null;
    return { role: item.role === "model" ? "assistant" : item.role, content: item.text.slice(0, 4000) };
  }).filter(Boolean);

  try {
    const upstream = await fetch("https://gen.pollinations.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": "Bearer " + POLLINATIONS_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: POLLINATIONS_TEXT_MODEL,
        messages: [
          { role: "system", content: "You are SHIVA AI, a helpful assistant. Answer clearly in the language the user uses, including Telugu. Be honest when unsure. Do not claim to have seen files or performed actions unless you actually have." },
          ...conversation
        ],
        max_tokens: 1000,
        stream: false
      }),
      signal: AbortSignal.timeout(45000)
    });

    if (!upstream.ok) {
      console.error("Pollinations API returned HTTP", upstream.status);
      return res.status(502).json({ error: "AI provider request failed. Check the provider key, model access, and account balance." });
    }
    const data = await upstream.json();
    const answer = data?.choices?.[0]?.message?.content;
    if (typeof answer !== "string" || !answer.trim()) {
      return res.status(502).json({ error: "AI provider returned an empty response. Please try again." });
    }
    return res.json({ answer: answer.trim(), mode: "pollinations-ai", configured: true });
  } catch (error) {
    console.error("AI request failed:", error?.name || "Error");
    return res.status(502).json({ error: "Could not reach the AI provider. Please try again later." });
  }
});

app.post("/api/image", (_req, res) => res.status(503).json({ error: "AI image generation is not connected yet." }));
app.post("/api/video", (_req, res) => res.status(503).json({ error: "AI video generation is not connected yet." }));

app.listen(port, "0.0.0.0", () => {
  console.log("SHIVA AI is listening on port " + port);
});
