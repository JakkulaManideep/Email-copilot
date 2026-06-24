# Email Copilot

Email Copilot is a Gmail-native Chrome extension plus Node.js API for human-style email drafting.

It includes:

- Gmail thread context extraction and editable draft insertion.
- Tone fingerprinting from sent-email samples.
- AI-slang detection personalized against the user's tone profile.
- Inline rewrite controls for selected text.
- Profile-only storage by default.

## Project Structure

- `api/`: Node.js backend with MongoDB, Gmail OAuth, profile scanning, draft generation, rewrite, analysis, and feedback endpoints.
- `extension/`: React + Manifest V3 Chrome extension for Gmail.
- `shared/`: shared TypeScript contracts used by the API and extension.

## Quick Start

1. Copy `.env.example` to `api/.env` and fill in values.
2. Install dependencies with `npm install`.
3. Start the API with `npm run dev:api`.
4. Build the extension with `npm run build --workspace extension`.
5. Load `extension/dist` as an unpacked Chrome extension.

The backend defaults to `AI_PROVIDER=mock`, so draft generation works before connecting a real model.
