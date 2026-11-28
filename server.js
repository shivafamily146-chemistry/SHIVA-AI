import "dotenv/config";
import express from "express";
import { GoogleGenAI } from "@google/genai";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const port = Number(process.env.PORT || 3000);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, configured: Boolean(process.env.GEMINI_API_KEY) });
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: "AI key is not configured yet. Add GEMINI_API_KEY to your private environment variables."
      });
    }

    const messages = req.body?.messages;
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 30) {
      return res.status(400).json({ error: "Please send a valid chat history (up to 30 messages)." });
    }

    const contents = messages
      .filter((m) => ["user", "model"].includes(m?.role) && typeof m?.text === "string")
      .map((m) => ({
        role: m.role,
        parts: [{ text: m.text.slice(0, 8000) }]
      }));

    if (!contents.length || contents[contents.length - 1].role !== "user") {
      return res.status(400).json({ error: "Your latest message is missing." });
    }

    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const result = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents,
      config: {
        systemInstruction: "You are SHIVA AI, a helpful, accurate assistant. Reply in the language the user uses, including Telugu or English. Be clear and concise. If unsure, say so."
      }
    });

    const answer = result.text?.trim();
    if (!answer) return res.status(502).json({ error: "The AI returned an empty response. Please try again." });
    res.json({ answer });
  } catch (error) {
    console.error("Chat request failed:", error?.message || error);
    res.status(500).json({ error: "SHIVA AI could not answer right now. Please try again later." });
  }
});

app.listen(port, "0.0.0.0", () => {
  console.log(`SHIVA AI is running on port ${port}`);
});
