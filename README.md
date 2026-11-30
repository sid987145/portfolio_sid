# Siddharth Chaudhary — Full-Stack Next.js 15 Portfolio

Production-ready **Next.js App Router** full-stack portfolio featuring:
- **Architectural Monochrome / Matte Graphite UI** (zero rainbow AI-template gradients — crisp `#000000` / `#111113` surfaces, hairline borders, monospace metadata, pure white primary CTAs).
- **Apple-style scroll choreography** (sticky scroll-scrubbed hero, word-by-word scroll-lit manifesto, spring sheet project modals).
- **Apple Titanium Micro-Dot BB-8 Hologram Agent** powered server-side by **Gemini 3.8 Flash** (`/api/bb8-chat`) with volumetric light beam projection, cursor head-tracking, idle watch-the-user behavior, and synthesized BB-8 audio.
- **Full-Stack Nodemailer Contact API** (`/api/contact`) sending both the owner notification email to `sid987145@gmail.com` and an automatic confirmation email to the visitor — with SMTP header-injection stripping, honeypot bot trap, and sliding-window rate limiting.

## Security Architecture
- All secrets (`GEMINI_API_KEY`, `SMTP_PASS`) live strictly in server-side `.env.local` and are never exposed to the browser.
- Gemini API key is passed via the `x-goog-api-key` HTTP header (never in query strings).
- `next.config.mjs` enforces `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Strict-Transport-Security`, `Referrer-Policy`, and `Permissions-Policy`.

## Local Setup
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` from `.env.example`:
   ```bash
   cp .env.example .env.local
   ```
   Fill in `GEMINI_API_KEY` (from Google AI Studio) and `SMTP_PASS` (your Gmail App Password for `testsid73@gmail.com`).
3. Run the unified full-stack Next.js app:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

## Automated Security & Service Tests
```bash
npm run test:api
```
