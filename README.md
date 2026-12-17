# TEJA AI Version 2.0 — OpenAI-powered starter

## What's included
- Responsive Android-friendly web app / installable PWA shell
- OpenAI Responses API backend proxy (API key stays on the server)
- English/Telugu-ready assistant prompt; text chat history stored locally
- Browser speech recognition and speech synthesis where supported
- Daily task planner, expense tracker and CSV export
- Notes editor and TXT export
- GJC Yerraguntla letter, proceedings, minutes and result-analysis templates
- Basic wellness journal and travel portal shortcuts

## Requirements
- Node.js 20+
- An OpenAI API project key with API billing/model access
- A server or hosting platform that can run Node.js

## Run locally
1. Extract the ZIP.
2. Install Node.js if needed.
3. In the project folder run: `npm install`
4. Copy `.env.example` to `.env`.
5. Open `.env` and set `OPENAI_API_KEY` to your own project API key. Keep this file private.
6. Run: `npm start`
7. Open `http://localhost:3000`

Do not paste your API key into ChatGPT, the browser app, screenshots, source code or a public repository. API usage is billed separately from ChatGPT subscriptions. Check API billing and usage limits in your OpenAI Platform account.

## Deploy
Deploy the full project to a Node.js host (for example, a service that supports Node web apps). Configure `OPENAI_API_KEY` and optionally `OPENAI_MODEL` as server-side environment variables in the host dashboard. Do not upload `.env`. Set HTTPS for production. Keep the app's public folder served by the backend.

## Android install
After deployment to HTTPS, open the site in Android Chrome and choose the browser menu → Install app / Add to Home screen. This package is a PWA web app, not a signed APK. A Play Store APK/AAB requires a separate Android wrapper and signing process.

## Important limitations / next development stage
This is a working starter, not a production-complete multi-user service. Local app data stays in the current browser and is not synchronized between devices. The backend currently has no user login, cloud database, per-user quotas, payment controls or admin panel. Do not expose this server publicly until you add authentication, HTTPS, per-user rate limits/quotas and monitoring. Gmail/Calendar are links only (OAuth integrations are not implemented). Travel portals open provider sites; no booking is performed. Photo/video editing and DOCX/PDF/XLSX generation need dedicated processing integrations. Wellness logging is not medical advice. Do not store passwords, OTPs, full payment card details or sensitive medical records.

## API implementation
Uses the official OpenAI JavaScript SDK and Responses API. Model is configurable through `OPENAI_MODEL` in the server environment. See OpenAI's official docs:
- https://developers.openai.com/api/docs/quickstart
- https://developers.openai.com/api/reference/overview
- https://developers.openai.com/api/docs/guides/api-keys
