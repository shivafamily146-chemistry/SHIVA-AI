# SHIVA AI

A mobile-friendly Telugu/English AI interface and browser-based video creator.

## Working now

- Responsive installable website (PWA).
- Browser-based animated video creator: enter a text prompt, choose a visual style and duration, preview the generated animation, and save it as a WebM file.
- Video creation runs locally in a supported browser and does not require an API key.

## Important distinction

The Video Creator is a template-based animated title/video maker. It does **not** generate photorealistic AI video from a prompt. The AI chat, AI image generation, and hosted AI video-model integrations are not connected yet. Do not present those as working until a suitable, permitted provider has been integrated and tested.

No unlimited free AI generation is promised. Never commit API keys, passwords, or other private credentials.

## Run locally

1. Install Node.js 22 or newer.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000` in a modern browser (Chrome recommended for WebM recording).

## Live website

https://shiva-ai-mf70.onrender.com

The Render free instance may sleep after inactivity. The PWA caches the website shell; video creation itself runs in the browser.