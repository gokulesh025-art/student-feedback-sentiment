# ClassPulse

ClassPulse analyzes one student comment at a time and returns a positive, neutral, or negative label and a short explanation. The browser UI offers example comments for all three labels. The application does not store feedback; remove names and personal details before using it.

The frontend uses HTML, CSS, and JavaScript. A Netlify Server endpoint calls Gemini through Netlify AI Gateway. If AI analysis is unavailable, the endpoint returns a clearly labeled, English-only estimate based on sentiment words. Use the original feedback, not the automated label alone, to make decisions.

The separate support chat at `/support/` invites users to describe what is bothering them and offers a short, empathetic AI reply. Recent turns are sent to the model for context through `POST /api/support`, but ClassPulse does not store or log the chat. Clearing the chat removes the browser transcript; it does not recall previously sent requests. The chat is not therapy or crisis monitoring, and the page shows human support options even when AI is unavailable. Possible urgent messages can trigger a fixed response directing the user to human help; this is not guaranteed detection or an emergency alert.

## Run locally

1. Use Node.js 24 or newer and Netlify CLI 27.17 or newer.
2. Run `npm install` and link the project with `netlify link` if not already linked.
3. Run `netlify dev --port 8889`, then open `http://localhost:8889`.

Netlify AI Gateway becomes available after the first production deploy. If local AI credentials are unavailable, the basic estimate still works without configuration.
