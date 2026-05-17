# VoiceAid Ghana

Multilingual AI health assistant for parents, caregivers, and community health workers (CHWs) in galamsey-affected communities in Ghana. Powered by [Khaya AI](https://khaya.ai).

## Architecture

```
/
├── backend/    Node.js + Express API (Render / Railway)
└── frontend/   Next.js 14 web app (Vercel)
```

## Prerequisites

| Tool | Version |
|------|---------|
| Node.js | ≥ 18.17 |
| Yarn | 1.x (classic) |

If your system Node is older, install Node 18 via Homebrew:
```bash
brew install node@18
export PATH="/opt/homebrew/opt/node@18/bin:$PATH"
```

## Quick start

### 1. Clone and install

```bash
git clone <repo-url>
cd voiceAid
yarn install --ignore-engines   # installs all workspaces
```

### 2. Configure environment

**Backend:**
```bash
cp backend/.env.example backend/.env
# Fill in at minimum: KHAYA_API_URL, KHAYA_API_KEY
```

**Frontend:**
```bash
cp frontend/.env.local.example frontend/.env.local
# NEXT_PUBLIC_API_URL defaults to http://localhost:3001
```

### 3. Run locally

```bash
# Terminal 1 — backend on :3001
yarn dev:backend

# Terminal 2 — frontend on :3000
yarn dev:frontend
```

Or both at once (requires concurrently):
```bash
yarn dev
```

## Environment variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `KHAYA_API_URL` | Full URL of the Khaya AI chat endpoint |
| `KHAYA_API_KEY` | Bearer token for Khaya AI |
| `TRANSCRIPTION_KEY` | AssemblyAI API key for voice transcription |
| `TWILIO_ACCOUNT_SID` | Twilio account SID |
| `TWILIO_AUTH_TOKEN` | Twilio auth token (used for webhook signature validation) |
| `TWILIO_WHATSAPP_NUMBER` | Twilio WhatsApp number (e.g. `whatsapp:+14155238886`) |
| `PORT` | HTTP port (default: `3001`) |

> **Without KHAYA_API_URL / KHAYA_API_KEY** the backend runs in **mock mode** — all `/chat` calls return realistic Twi-language responses without hitting the real model. This is the default for local development.

### Frontend (`frontend/.env.local`)

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | Backend base URL (default: `http://localhost:3001`) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Twilio WhatsApp number shown on the landing page |

## API reference

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/session/new` | Create session → `{ session_id, created_at }` |
| `GET` | `/session/:id` | Get session metadata + message count |
| `POST` | `/chat` | Send message → `{ response, language_detected, urgency, response_time_ms }` |
| `POST` | `/transcribe` | Upload audio → `{ transcript, language_detected, duration_seconds }` |
| `GET` | `/health` | Liveness check → `{ status: "ok", model: "khaya-ai", timestamp }` |
| `POST` | `/webhook/whatsapp` | Twilio webhook (text + voice notes) |

### `/chat` request body

```json
{
  "session_id": "uuid",
  "language": "tw",
  "input_type": "text",
  "text": "Me ba wɔ seizure",
  "user_type": "parent"
}
```

`user_type` options: `parent` | `chw` | `evaluator`
`urgency` response values: `red` | `amber` | `green`

## Connecting Khaya AI

1. Obtain your endpoint URL and API key from the Khaya AI team.
2. Set in `backend/.env`:
   ```
   KHAYA_API_URL=https://api.khaya.ai/v1/chat
   KHAYA_API_KEY=sk-...
   ```
3. Restart the backend. The startup log will confirm: `Khaya AI: connected`.

The backend sends this exact payload to Khaya AI:
```json
{
  "session_id": "...",
  "language": "tw",
  "input_type": "text",
  "text": "...",
  "history": [...],
  "user_type": "parent"
}
```

## WhatsApp (Twilio) setup

1. Create a Twilio account and activate a WhatsApp sender.
2. Fill in `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_NUMBER` in `backend/.env`.
3. Expose the backend publicly (e.g. via ngrok for local dev):
   ```bash
   ngrok http 3001
   ```
4. In the Twilio console, set the WhatsApp webhook URL to:
   ```
   https://<your-ngrok-url>/webhook/whatsapp
   ```
5. Test by sending a WhatsApp message to your Twilio number.

**CHW mode:** Send the message `CHW` to switch the session to clinician-level responses.

## Deployment

### Backend → Render (or Railway)

1. Push the repo to GitHub.
2. Create a new Web Service on Render pointing at `/backend`.
3. Set build command: `yarn install` / start command: `node src/index.js`.
4. Add all env vars in the Render dashboard.
5. Set `NODE_VERSION=18` in the env vars.

### Frontend → Vercel

1. Import the repo in Vercel; set **Root Directory** to `frontend`.
2. Add `NEXT_PUBLIC_API_URL` pointing to your Render backend URL.
3. Deploy.

## Project structure

```
backend/
  src/
    index.js               Express entry point
    routes/
      session.js           POST /session/new, GET /session/:id
      chat.js              POST /chat
      transcribe.js        POST /transcribe
      whatsapp.js          POST /webhook/whatsapp
    services/
      sessionStore.js      In-memory session Map
      khayaClient.js       Khaya AI client + mock fallback
    utils/
      urgencyClassifier.js Keyword urgency classifier (EN + Twi)

frontend/
  src/
    app/
      layout.tsx           Root layout + metadata
      page.tsx             Landing page + chat view (single SPA)
      globals.css          Tailwind base + custom animations
    lib/
      api.ts               Typed fetch wrappers for backend
      scenarios.ts         Demo scenario definitions
    components/
      ChatMessage.tsx      User/AI message bubbles + urgency actions
      ChatInput.tsx        Text input + hold-to-record mic
      TypingIndicator.tsx  Animated dots while waiting for response
      UrgencyBadge.tsx     Red / Amber / Green pill badge
      DisclaimerModal.tsx  First-load disclaimer (EN + Twi)
      EvaluatorPanel.tsx   Desktop sidebar for demo evaluation
```

## Urgency levels

| Level | Triggers | Frontend action |
|-------|----------|-----------------|
| RED | seizure, unconscious, mercury, cannot breathe, severe, emergency | "Emergency: 193" call button |
| AMBER | vomiting, diarrhoea, high fever, contaminated water, persistent | "Find nearest CHPS" link |
| GREEN | mild fever, rest, drink water, kakra, normal | No extra action |

## Languages

| Language | Code | Status |
|----------|------|--------|
| Twi | `tw` | Active |
| English | `en` | Active |
| Ga | `ga` | Coming soon |
| Dagbani | `dag` | Coming soon |
| Fante | `fat` | Coming soon |

## Privacy

Console logs include: `session_id`, `input_type`, `urgency_level`, `response_time_ms`.
Message content is **never** logged.
