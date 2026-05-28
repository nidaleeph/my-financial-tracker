# Expense Tracker — Starter Scaffold

A minimal Vite + React + TypeScript + Tailwind project preconfigured with the design tokens. Run it, then port the screens from `../reference/` into `src/`.

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:5173 — you should see a dark page confirming tokens are wired up.

## Project structure

```
starter/
├── index.html              # Vite entry, loads Google Fonts
├── package.json
├── tailwind.config.js      # Token references via CSS vars
├── tsconfig.json
├── vite.config.ts
└── src/
    ├── main.tsx
    ├── App.tsx             # Placeholder — replace with your shell
    ├── theme.css           # CSS variable tokens for dark/light + accents
    └── data/
        ├── types.ts        # Domain types
        ├── sample.ts       # Seed data ported from reference
        └── derived.ts      # Pure calculation helpers
```

## Wiring tokens to Tailwind

The `tailwind.config.js` aliases all design tokens as Tailwind colors, so you can write:

```tsx
<div className="bg-surface border border-border text-fg">
  <span className="text-accent">₱294,150</span>
</div>
```

This way you stay close to the prototype's class names while still being type-safe.

## Where to start

1. Build out `src/components/` with the primitives listed in the parent README:
   `Icon`, `Card`, `NumberRoll`, `KPI`, `Bar`, `Ring`, `Sparkline`, `Pill`, `StatusDot`, `Button`.
2. Build `src/screens/HomeScreen.tsx` first — the wedding hero is the emotional core.
3. Use `lucide-react` for icons (closely matches the prototype's monoline 1.5px style).
4. Use `zustand` to set up a store reading from `data/sample.ts`.

## Open reference files

The HTML prototype is in `../reference/Expense Tracker.html`. Open it directly in a browser — no build needed (CDN-based React + Tailwind). Inspect the DOM and computed styles to verify your port matches.
