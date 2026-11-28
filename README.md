# SHIVA AI

A mobile-friendly Telugu/English assistant project.

## Implemented in the repository

- Chat UI with Telugu and English prompts.
- Server-side Pollinations Chat Completions integration.
- Photo attachments sent as multimodal image input when the configured text model supports vision.
- Server-side image-generation route.
- Browser-based template video creator (WebM); this is **not** generative AI video.
- API health endpoint reports which server integrations are configured.

## Provider setup and limits

The repository does not include a provider credential. A parent or guardian must review the provider's current terms, account eligibility, pricing, and model permissions, then manage any required secret securely in the hosting provider's environment settings. Never put secret keys in frontend code, Git commits, screenshots, or chat messages.

Environment variables:
- `POLLINATIONS_API_KEY` — required for provider-backed chat, photo understanding, and image generation.
- `POLLINATIONS_TEXT_MODEL` — optional; defaults to `openai/gpt-5.4-nano` (must support image input for photo understanding).
- `POLLINATIONS_IMAGE_MODEL` — optional; defaults to `black-forest-labs/flux.1-schnell` (must be permitted for the key).

A key alone does not guarantee free usage. Check the provider's current model prices, key budget, and permissions before enabling generation. The server returns a clear error if provider access is missing or fails.

## Not implemented yet

- AI video understanding.
- Generative AI video creation.
- Image editing.
- Streaming chat responses.

The existing Video Creator produces simple browser-rendered template animations only.

## Run locally

1. Install Node.js 22 or newer.
2. Run `npm install`.
3. Run `npm start`.
4. Open `http://localhost:3000`.

## Live website

https://shiva-ai-mf70.onrender.com

Render may take time to redeploy after a GitHub commit, and free services may sleep after inactivity.
