# SHIVA AI

A mobile-friendly Telugu/English assistant interface and browser-based video creator.

## Working features

- Installable website (PWA).
- Basic local rule-based chat for greetings, simple arithmetic, and limited help prompts.
- Browser-based animated video creator with prompt text, four visual styles, 5/10/15-second durations, preview, and WebM download.

## Not full AI yet

The chat currently uses simple programmed rules; it is **not a generative AI model** and cannot answer arbitrary questions. AI image generation and AI text-to-video generation are not connected. The Video Creator makes template-based animations, not photorealistic AI-generated scenes.

A real AI provider must be suitable for the audience, permitted by its terms, configured securely on the server, and tested. Do not bypass age restrictions or put API keys in browser code or public commits. No unlimited free AI generation is promised.

## Run locally

1. Install Node.js 22 or newer.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000` in a modern browser.

## Live website

https://shiva-ai-mf70.onrender.com

Render free services may sleep after inactivity. The PWA caches the website shell; server chat requires an internet connection.