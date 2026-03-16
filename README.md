# PromptCraft AI — React App

A 2-page AI prompt optimizer built with React + Vite.

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Pages

- **Landing** — Click the orb to toggle spinning rings. Click "Get started" to go to the app.
- **App** — Enter a prompt, click "Optimize prompt". The Anthropic API call optimizes it and shows before/after comparison with a token & cost breakdown table.

## Notes

- The Anthropic API call is made directly from the browser. In production, proxy it through your backend to protect your API key.
- Model used: `claude-sonnet-4-20250514`
