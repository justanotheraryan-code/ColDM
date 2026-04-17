# COLDDM // COLD OUTREACH TERMINAL

Cold outreach message generator for founders and operators.

Input their role, company, your ask, and platform. Get 3 tone variants — direct, warm, punchy — with one-click copy.

---

## Stack

- React + Vite (frontend)
- Express (backend)
- Claude claude-sonnet-4-6 via Anthropic SDK (message generation)

---

## Setup

```bash
npm install
cp .env.example .env
# add your ANTHROPIC_API_KEY to .env
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

> Without an API key the server runs in mock mode and returns placeholder messages.

---

## Inputs

| Field | Required | Notes |
|---|---|---|
| Their role | Yes | e.g. "Head of Growth at Stripe" |
| Their company | Yes | |
| Your ask | Yes | What do you want from them? |
| Your context | No | One line about who you are |
| Platform | Yes | LinkedIn / Email / X |

## Output

Three message variants per generation:

- **DIRECT** — zero fluff, ask by line two
- **WARM** — human hook, earn it then ask
- **PUNCHY** — pattern interrupt, hook-first

Platform-aware: LinkedIn (300 chr), X (250 chr), Email (subject + body).

---

## Scripts

```bash
npm run dev      # start both Express server and Vite dev server
npm run build    # production build
npm run server   # Express server only
```
