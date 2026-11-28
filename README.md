# SHIVA AI

A mobile-friendly Telugu/English AI assistant interface preview built with Node.js and Express. The website is also configured as an installable Progressive Web App (PWA) with an offline-cached app shell.

## Current status

This repository contains a working website shell and preview interface. It is **not yet a functioning AI service**.

- Responsive chat-style interface
- Telugu and English branding
- Image and video feature previews
- Express server and health endpoint
- Installable PWA manifest and app icon
- Offline-cached website shell (API calls are not cached)
- Basic browser security headers
- Render deployment blueprint and Dockerfile

The chat, image, and video generation endpoints intentionally return an unavailable response. No API keys are needed or accepted in this preview.

## Run the preview

1. Install Node.js 22 or newer.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000`.

## Live preview

https://shiva-ai-mf70.onrender.com

The Render free instance may sleep after inactivity. The offline cache stores only the website shell; AI generation is not available offline.

## Deploy

The repository includes `render.yaml` for a free Render web-service preview. Connect the repository in Render and deploy the blueprint. Free services may sleep after inactivity and take time to wake up. See Render's free service limitations.

GitHub Pages cannot run this Node.js server.

## AI provider note

Do not add a Gemini API key to this project. Google's Gemini API additional terms state that API users must be at least 18 and that API clients must not be directed to, or likely to be accessed by, people under 18. A suitable provider and compliant audience/use case must be established before enabling AI features.

Video generation also needs a separately supported provider and may have usage charges. No unlimited free AI generation is promised.

## Security

Never commit passwords, API keys, or other private credentials to this public repository.
