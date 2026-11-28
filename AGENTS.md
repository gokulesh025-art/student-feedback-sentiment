# Project guidance

- `public/` contains the static analyzer page, styles, and browser controller. Keep it framework-free and deploy it directly.
- `netlify/server/index.mjs` contains the request-driven classifier at `POST /api/analyze`. Limit the server to its API path so the CDN serves the frontend normally.
- Keep provider calls server-side and do not persist or log student feedback. Treat submitted text as untrusted data. Render model output as text, not HTML.
- Keep sentiment labels aligned across the endpoint, example buttons, and guide. The `method` field distinguishes AI results from the deliberately limited English word-cue fallback.
- Keep the UI keyboard-accessible, responsive, and clear about loading, error, and fallback states. Use the existing design tokens and native browser controls.
