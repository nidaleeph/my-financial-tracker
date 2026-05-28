# Claude Code — Project Instructions

You're being asked to implement a high-fidelity mobile-first **Expense Tracker** based on a designer's HTML prototype.

## Read first

1. `README.md` (this folder) — full design spec, tokens, screen-by-screen layout
2. `reference/Expense Tracker.html` — the prototype. Open it in a browser. Use it as the visual source of truth.
3. `reference/mobile-screens.jsx` — screen components written in React
4. `reference/components.jsx` — shared primitives
5. `reference/data.js` — data model

## Then implement

The `starter/` folder is a Vite + React + TypeScript + Tailwind scaffold with all design tokens preconfigured. `cd starter && npm install && npm run dev` to start.

**Build order:**
1. `src/components/` — primitives (Icon, Card, KPI, Bar, Ring, Sparkline, Pill, StatusDot, NumberRoll, Button)
2. `src/screens/HomeScreen.tsx` + `WeddingHero` component (the emotional core)
3. `src/screens/WeddingSheet.tsx` (modal)
4. `src/screens/GoalsScreen.tsx`
5. `src/screens/SpendScreen.tsx`
6. `src/screens/InvestScreen.tsx`, `YouScreen.tsx`
7. App shell with bottom-tab navigation

## Style fidelity is critical

This is a **hi-fi** handoff. Match colors, spacing, type sizes, and animations exactly. The token values in `starter/src/theme.css` and `starter/tailwind.config.js` are authoritative — if the prototype HTML differs, the token wins.

## What NOT to do

- Don't copy the HTML files verbatim — they use CDN React + Tailwind play mode. Port them into the Vite app.
- Don't introduce new colors. Stay in the token system.
- Don't use a different icon library without verifying it matches the monoline 1.5px style. `lucide-react` is the closest match — recommended.
- Don't add features not in the design (no "AI insights chat", no extra screens). Open questions are in the README.

## Stack

Already declared in `starter/package.json`:
- React 18 + TypeScript
- Vite
- Tailwind CSS
- date-fns (date math)
- lucide-react (icons — alternative to the inline SVG set in the prototype)
- zustand (state)

Add nothing else unless asked.

## Currency

PHP only (₱ symbol). Use `Intl.NumberFormat('en-US')` for thousands separators (the prototype uses `en-US` formatting with manual `₱` prefix, not `'en-PH'`, intentionally — keeps the comma style consistent).
