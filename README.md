# SHIVA AI

A responsive Telugu/English AI web app starter using Node.js, Express, and Google's Gemini API.

## Included

- Mobile-friendly chat UI
- Telugu and English chat responses
- Text-to-image generation using Gemini image generation
- Server-side API key handling (the key is never sent to the browser)
- Basic request limits and input validation
- Video tab marked unavailable until a video provider is configured

## Requirements

- Node.js 22+
- A Gemini API key managed by an eligible adult account holder
- A Node.js hosting service for public deployment

## Run locally

1. Copy `.env.example` to `.env`.
2. Set `GEMINI_API_KEY` in the private `.env` file.
3. Run `npm install`.
4. Run `npm start`.
5. Open `http://localhost:3000`.

Never commit `.env`, paste API keys into chat, or expose keys in screenshots or browser JavaScript.

## Environment variables

- `GEMINI_API_KEY` — required, private server-side secret.
- `GEMINI_CHAT_MODEL` — optional; defaults to `gemini-3.5-flash`.
- `GEMINI_IMAGE_MODEL` — optional; defaults to `gemini-nano-banana-2.1`.
- `PORT` — optional; defaults to 3000.

## Deployment

This project needs a Node.js server. GitHub Pages alone cannot run `server.js`. Deploy to a Node.js host and add `GEMINI_API_KEY` through that host's private environment-variable settings. Do not put the key in GitHub files.

## Video generation

Video generation is intentionally not enabled in this starter. It requires a separate provider configuration, eligible account access, storage/hosting decisions, and may incur usage charges. Do not assume it is free or available on every account.

## Costs and limits

GitHub repository hosting does not pay for AI inference. Model access, quotas, and charges depend on the provider and account. No unlimited free usage is promised.
