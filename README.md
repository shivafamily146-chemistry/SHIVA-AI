# SHIVA AI

A mobile-friendly Telugu and English AI chat starter using Node.js, Express, and Google's Gemini API.

## Current features

- Responsive chat interface for phones and desktops
- Telugu and English conversation support
- Chat context sent to the AI
- Gemini API key stays on the server (never put it in browser code)

## Run locally

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env`.
3. Put your Gemini API key in the `GEMINI_API_KEY` value in `.env`.
4. Keep `.env` private. It is ignored by Git and must never be committed.
5. Run:

   ```bash
   npm install
   npm start
   ```

6. Open `http://localhost:3000`.

## Environment variables

- `GEMINI_API_KEY` — required; configure as a private environment variable on your hosting provider.
- `PORT` — optional; defaults to 3000.

## Important

The chat backend needs a valid Gemini API key and a server host. GitHub Pages alone can host static files but cannot run this Node.js backend. API usage may have limits or costs depending on the account and model. Never share your API key in chat, screenshots, or public GitHub files.

## Roadmap

- Image generation after choosing a supported image model/provider
- Video generation after choosing a supported video model/provider
- Chat history and optional voice features
- Deployment with a separate Node.js backend host

Image and video generation are not enabled in this starter yet; availability and free quotas depend on the selected provider.
