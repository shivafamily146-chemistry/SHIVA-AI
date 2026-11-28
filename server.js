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
  res.json({ ok: true, mode: "preview", chatConfigured: false, imageConfigured: false, videoConfigured: false });
});

const unavailable = (_req, res) => res.status(503).json({
  error: "This is a preview build. AI generation is not connected."
});
app.post("/api/chat", unavailable);
app.post("/api/image", unavailable);
app.post("/api/video", unavailable);

app.listen(port, "0.0.0.0", () => {
  console.log("SHIVA AI preview is listening on port " + port);
});
