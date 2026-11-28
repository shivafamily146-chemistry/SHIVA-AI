import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT || 3000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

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
  res.json({ ok: true, mode: "basic-local-assistant", chatConfigured: false, basicAssistantAvailable: true, imageConfigured: false, videoConfigured: false, visionConfigured: false, mediaUploadConfigured: false });
});

// A small deterministic helper, not a generative AI model.
function replyTo(message) {
  const q = message.trim();
  const lower = q.toLowerCase();
  if (/^(hi|hello|hey|namaste)\b/.test(lower)) return "Hello! I am SHIVA Assistant. I can help with simple questions, basic calculations, and website guidance. Telugu or English is okay.";
  if (/^(నమస్కారం|హాయ్|హలో)/.test(q)) return "నమస్కారం! నేను SHIVA Assistant. సాధారణ ప్రశ్నలు, లెక్కలు, వెబ్‌సైట్ సహాయం చేయగలను. మీ ప్రశ్న అడగండి.";
  if (/\b(help|what can you do|features)\b/.test(lower)) return "I can respond to greetings, explain what this demo can do, and solve simple arithmetic. This is a basic rule-based assistant, not a full AI model. AI chat and image generation still need an eligible provider.";
  if (/\b(నువ్వు ఏమి చేయగలవు|సహాయం|ఏమి చేయగలవు)\b/.test(q)) return "నేను సాధారణ ప్రశ్నలకు చిన్న సమాధానాలు, ప్రాథమిక లెక్కలు, వెబ్‌సైట్ సహాయం ఇవ్వగలను. ఇది పూర్తి AI మోడల్ కాదు; నియమాల ఆధారంగా పనిచేసే చిన్న assistant.";
  const arithmetic = q.match(/^\s*(-?\d+(?:\.\d+)?)\s*([+*/%-])\s*(-?\d+(?:\.\d+)?)\s*=?\s*$/);
  if (arithmetic) {
    const a=Number(arithmetic[1]), op=arithmetic[2], b=Number(arithmetic[3]);
    if ((op==="/" || op==="%") && b===0) return "Zeroతో భాగించలేము.";
    const result = op==="+"?a+b:op==="-"?a-b:op==="*"?a*b:op==="/"?a/b:a%b;
    return "Answer: " + String(result);
  }
  if (/\b(thank you|thanks)\b/.test(lower)) return "You're welcome! Ask another simple question whenever you like.";
  if (/\b(ధన్యవాదాలు)\b/.test(q)) return "స్వాగతం! ఇంకో ప్రశ్న అడగండి.";
  return "I received your message: “" + q.slice(0,500) + "”. This basic demo does not understand open-ended questions yet. A real conversational AI model is not connected, so I don't want to invent an answer.";
}
app.post("/api/chat", (req, res) => {
  const messages = req.body?.messages;
  if (!Array.isArray(messages) || messages.length===0) return res.status(400).json({ error: "Send at least one message." });
  const last = messages[messages.length-1];
  if (!last || last.role!=="user" || typeof last.text!=="string" || !last.text.trim()) return res.status(400).json({ error: "Invalid message." });
  if (last.text.length>2000) return res.status(413).json({ error: "Message is too long. Keep it under 2,000 characters." });
  res.json({ answer: replyTo(last.text), mode: "basic-local-assistant" });
});
app.post("/api/image", (_req, res) => res.status(503).json({ error: "AI image generation is not connected yet." }));
app.post("/api/video", (_req, res) => res.status(503).json({ error: "AI video generation is not connected. Use the browser Video Creator for template-based animations." }));

app.listen(port, "0.0.0.0", () => {
  console.log("SHIVA AI is listening on port " + port);
});
