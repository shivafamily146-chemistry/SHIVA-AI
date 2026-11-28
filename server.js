import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT || 3000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const POLLINATIONS_API_KEY = process.env.POLLINATIONS_API_KEY;
const POLLINATIONS_TEXT_MODEL = process.env.POLLINATIONS_TEXT_MODEL || "openai/gpt-5.4-nano";
const POLLINATIONS_IMAGE_MODEL = process.env.POLLINATIONS_IMAGE_MODEL || "black-forest-labs/flux.1-schnell";

app.disable("x-powered-by");
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  next();
});
app.use(express.json({ limit: "14mb" }));
app.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    mode: POLLINATIONS_API_KEY ? "pollinations-ai" : "basic-local-assistant",
    chatConfigured: Boolean(POLLINATIONS_API_KEY),
    imageConfigured: Boolean(POLLINATIONS_API_KEY),
    basicAssistantAvailable: true,
    videoConfigured: false,
    visionConfigured: Boolean(POLLINATIONS_API_KEY),
    mediaUploadConfigured: Boolean(POLLINATIONS_API_KEY)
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

  if (!POLLINATIONS_API_KEY) {
    return res.json({ answer: replyTo(last.text), mode: "basic-local-assistant", configured: false });
  }

  const conversation = messages.slice(-20).map((item) => {
    if (!item || !["user", "assistant", "model"].includes(item.role) || typeof item.text !== "string") return null;
    const content = [{ type: "text", text: item.text.slice(0, 4000) }];
    if (item === last && item.role === "user" && Array.isArray(item.images)) {
      for (const image of item.images.slice(0, 4)) {
        if (typeof image !== "string" || !/^data:image\\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(image) || image.length > 4_300_000) continue;
        content.push({ type: "image_url", image_url: { url: image, detail: "high" } });
      }
    }
    return { role: item.role === "model" ? "assistant" : item.role, content: content.length === 1 ? item.text.slice(0, 4000) : content };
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

app.post("/api/image", async (req, res) => {
  const prompt = req.body?.prompt;
  if (typeof prompt !== "string" || prompt.trim().length < 3 || prompt.length > 1200) {
    return res.status(400).json({ error: "Enter an image prompt between 3 and 1,200 characters." });
  }
  if (!POLLINATIONS_API_KEY) return res.status(503).json({ error: "Image AI is not configured on the server yet." });
  try {
    const url = "https://gen.pollinations.ai/image/" + encodeURIComponent(prompt.trim()) + "?model=" + encodeURIComponent(POLLINATIONS_IMAGE_MODEL) + "&width=1024&height=1024&safe=true";
    const upstream = await fetch(url, {
      headers: { "Authorization": "Bearer " + POLLINATIONS_API_KEY },
      signal: AbortSignal.timeout(90000)
    });
    if (!upstream.ok) {
      console.error("Pollinations image API returned HTTP", upstream.status);
      return res.status(502).json({ error: "Image provider request failed. Check image-model permission and account balance." });
    }
    const type = upstream.headers.get("content-type") || "";
    if (!type.startsWith("image/")) return res.status(502).json({ error: "Image provider did not return an image." });
    const bytes = Buffer.from(await upstream.arrayBuffer());
    if (bytes.length > 10 * 1024 * 1024) return res.status(502).json({ error: "Generated image is too large to display." });
    return res.json({ image: "data:" + type + ";base64," + bytes.toString("base64") });
  } catch (error) {
    console.error("Image request failed:", error?.name || "Error");
    return res.status(502).json({ error: "Could not reach the image provider. Please try again later." });
  }
});
app.post("/api/video", (_req, res) => res.status(503).json({ error: "AI video generation is not connected yet. The browser creator makes template animations only." }));

app.listen(port, "0.0.0.0", () => {
  console.log("SHIVA AI is listening on port " + port);
});
