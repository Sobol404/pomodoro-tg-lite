# 🍅 Pomodoro — Telegram Mini App (Lite)

Zero-backend Pomodoro timer for Telegram. All data in localStorage. Deploy in 2 minutes.

## Quick Deploy

```bash
# 1. Push to GitHub
git init && git add -A && git commit -m "init"
gh repo create pomodoro-tg --public --push

# 2. Deploy on Vercel
#    → vercel.com → New Project → Import repo → Deploy

# 3. Telegram
#    → @BotFather → /newapp → paste your Vercel URL
```

That's it. No database, no env vars, no backend.

## Features

- ⏱️ Circular SVG timer with 4 modes (Focus / Short Break / Long Break / Deep Work)
- ✅ Task list with 8 colors — timer takes active task's color
- 🔊 5 completion sounds generated via Web Audio API (zero audio files)
- 📊 Analytics: bar charts, GitHub-style heatmap, period comparisons
- ⚙️ Custom durations, auto mode switching, sound preview
- 📱 Telegram WebApp integration (identity, haptic feedback)
- 💾 Background-safe timer (wall clock time) + localStorage persistence

## Stack

React + Vite + TypeScript. No backend. ~15 files total.

## Local Dev

```bash
npm install
npm run dev
```

## Want Supabase Later?

Replace `src/lib/storage.ts` with Supabase calls. The hooks are already structured for it — just swap the data layer.
