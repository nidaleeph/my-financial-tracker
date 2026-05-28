# Handoff: Expense Tracker — "Mission Control"

A mobile-first personal finance & goals tracker. The current focus goal is a Feb 25, 2027 wedding (₱600K budget against ₱450K current savings, with ~9 months runway).

---

## About the Design Files

The HTML files in this bundle are **design references** created as a prototype — they demonstrate the intended look, behavior, and information architecture. **Do not ship the HTML directly.** Recreate these designs in your target codebase using its established patterns. If no codebase exists yet, scaffold a fresh React + Vite + TypeScript + Tailwind project (recommended stack matches the prototype best).

The original prototype uses:
- React 18 (CDN, JSX via Babel)
- Tailwind CSS (CDN play mode)
- Google Fonts: Space Grotesk, JetBrains Mono, Instrument Serif

---

## Fidelity

**High-fidelity.** Final colors, typography, spacing, and component composition are intentional. Match them pixel-for-pixel within your stack's conventions. Interactions (tab switching, modal sheets) are sketched — you may use any state library appropriate to your codebase.

---

## Aesthetic Direction — "Mission Control"

Original visual language. Not based on or copied from any third-party app. Key qualities:

- **Warm dark base** (`oklch(0.165 0.005 80)`) — not pure black; faintly warm so accent reads cleanly
- **Monospace numerics everywhere** — JetBrains Mono with tabular nums for all amounts, percentages, dates
- **Single electric-lime accent** — `oklch(0.92 0.18 130)` — used sparingly for positive indicators, primary CTAs, "on pace" status
- **Subtle motion** — numbers count up on mount (700ms ease-out cubic), progress rings/bars animate from 0
- **Serif display moments** — Instrument Serif italic for emotional words ("Wedding") so the personal-goal hero feels human against the technical chrome

---

## Information Architecture

Five primary tabs (bottom nav):

| Tab    | Purpose                                                   |
|--------|-----------------------------------------------------------|
| Home   | Dashboard — cash flow this month, wedding hero, KPIs      |
| Spend  | Fixed expenses, category breakdown, end-date timeline     |
| Goals  | All financial goals; wedding gets hero treatment          |
| Invest | Portfolio allocation, holdings, YTD performance           |
| You    | Profile, settings, theme tweaks, export                   |

Plus one **modal sheet**: Wedding Detail (opens from Home or Goals).

---

## Screens

### 1. Home Screen

**Purpose:** At-a-glance view of monthly financial health and primary goal progress.

**Layout (top → bottom):**
1. Header row (px-5, py-3): greeting + month label, search + bell icons (right)
2. Cash flow headline (px-5, py-4): "+₱199,850" in 52px lime mono, with sub-line breakdown
3. **Wedding Hero card** (mx-5, p-5, rounded-3xl) — see "Wedding Hero" component
4. KPI grid (px-5, grid-cols-2, gap-3) — Income & Expenses tiles, each with sparkline
5. Goals strip (horizontal scroll) — 4 mini goal cards
6. Insights (px-5) — 2 stacked insight cards with icons

**Spacing rhythm:** mt-6 between major sections, mt-4 inside sections.

### 2. Spend Screen

**Purpose:** Understand fixed expenses, what ends when, and where the money goes.

**Layout:**
1. Screen title with eyebrow ("Fixed Expenses · May 2026")
2. Total expenses headline (44px mono)
3. Category breakdown card — stacked horizontal bar + legend grid (2 cols)
4. Category filter chips (horizontal scroll)
5. Expense list — each row: icon tile (40×40), label + amount, months-left + end date
6. "Coming Free" callout card (dashed border, accent bg) — shows when major expenses end

### 3. Goals Screen

**Purpose:** Track all financial goals with the wedding as primary.

**Layout:**
1. Screen title ("4 goals tracked")
2. Tab segmented control (Active / Future / Done)
3. **Wedding Hero card** (reused)
4. Other goal cards — each shows icon, label, target date, priority pill, progress bar, monthly pace
5. "+ New Goal" dashed button

### 4. Wedding Detail Sheet (modal)

**Purpose:** Deep view of the primary goal with budget breakdown.

**Layout:**
1. Sticky header with back arrow + "Goal Detail" label + EDIT button
2. Centered eyebrow + "Wedding" in 52px Instrument Serif italic + date
3. Large progress ring (200×200, 10px stroke) — % saved, ₱ amounts inside
4. Stats row (grid-cols-3): days left, per month, remaining
5. Budget allocation list — 8 categories, each with row + mini progress bar + %
6. Primary CTA: "Allocate to Wedding Fund" (12h, full width, lime bg)

### 5. Invest Screen

**Purpose:** Portfolio overview, allocation, and suggestions.

**Layout:**
1. Title + total invested (44px mono)
2. YTD % + monthly contribution sub-line
3. Allocation viz — horizontal flex of color-coded blocks proportional to allocation
4. Holdings list — name + type, amount + YTD%
5. "Suggested Move" callout

### 6. You Screen

**Purpose:** Personal info, settings, preferences.

**Layout:**
1. Profile card — avatar (lime→cyan gradient), name, total savings
2. Quick stats grid (Net Worth, Save Rate)
3. Preferences list (rounded card, divided rows): Tweaks, Pay Period, Currency, Notifications, Export

---

## Core Components

### `<KPI>` — KPI Tile
- Card 140px min-height, p-5
- Top row: trend icon (left) + label (right, 11px uppercase mono tracking-[0.14em])
- Big number: 34px JetBrains Mono, leading-none, optional accent color
- Sub-line: 12px muted

### `<Ring>` — Progress Ring
- SVG circle, configurable size + stroke width
- Track: var(--surface-hi), filled portion: var(--accent)
- 800ms ease animation on stroke-dashoffset
- Center label slot (children)

### `<Bar>` — Progress Bar
- Default height: 6px, fully rounded
- Track: var(--surface-hi), fill: var(--accent)
- 700ms transition on width

### `<Sparkline>` — Mini chart
- SVG line + filled area (12% opacity of accent)
- End-cap dot
- Default 100×28

### `<NumberRoll>` — Animated counter
- 700ms cubic ease-out from previous value
- Tabular numerals, configurable prefix/suffix/decimals

### `<Pill>` — Badge
- 10px uppercase mono, tracking-wider
- Tones: default, accent, warn, danger, muted
- Optional leading icon (10×10)

### `<StatusDot>` — Live indicator
- 8×8 dot with ping animation (2s infinite)
- Tones: accent, warn, danger

### `<Icon>` — Inline SVG
- 24×24 viewBox, currentColor stroke, 1.5px strokeWidth default
- Catalog: home, car, phone, laptop, key, dumbbell, hand, bolt, road, tv, sparkle, wallet, trend, target, spark, ring, plus, arrow, arrowDown, arrowUp, grid, layers, chart, pie, calendar, download, settings, flow, check, clock, flame, eye, dot, bell, search

---

## Design Tokens

### Colors (dark theme)

```css
--bg:           oklch(0.165 0.005 80)     /* base background, warm near-black */
--surface:      oklch(0.215 0.008 80)     /* cards */
--surface-hi:   oklch(0.27  0.008 80)     /* elevated / hover */
--border:       oklch(0.32  0.006 80 / 0.6)
--border-hi:    oklch(0.4   0.006 80 / 0.8)
--fg:           oklch(0.96  0.005 80)     /* primary text */
--muted:        oklch(0.62  0.008 80)     /* secondary text */

--accent:       oklch(0.92 0.18 130)      /* electric lime — default */
--accent-fg:    oklch(0.18 0.01 130)      /* text on accent */
--accent-bg:    oklch(0.92 0.18 130 / 0.1)
--accent-border:oklch(0.92 0.18 130 / 0.3)

--warn:         oklch(0.82 0.15 70)
--warn-bg:      oklch(0.82 0.15 70 / 0.1)
--warn-border:  oklch(0.82 0.15 70 / 0.3)

--danger:       oklch(0.72 0.16 25)
--danger-bg:    oklch(0.72 0.16 25 / 0.1)
--danger-border:oklch(0.72 0.16 25 / 0.3)
```

### Alternate accents

```css
[data-accent="cyan"]    --accent: oklch(0.85 0.16 210)
[data-accent="magenta"] --accent: oklch(0.78 0.22 340)
[data-accent="amber"]   --accent: oklch(0.85 0.17 80)
```

### Light theme

```css
--bg:         oklch(0.985 0.003 80)
--surface:    oklch(0.97 0.004 80)
--surface-hi: oklch(0.93 0.005 80)
--border:     oklch(0.85 0.006 80 / 0.8)
--fg:         oklch(0.2 0.01 80)
--muted:      oklch(0.5 0.008 80)
--accent:     oklch(0.65 0.2 145)
```

### Typography

```
UI:       Space Grotesk     (300, 400, 500, 600, 700)
Mono:     JetBrains Mono    (300, 400, 500, 600) — all numbers/dates use this
Display:  Instrument Serif  (regular + italic) — only for emotional moments
```

Type scale:
- Display hero: 52px / leading-[1] / italic for the goal name on the sheet
- Page H1: 28px medium tracking-tight leading-[1.1]
- Big number: 44px mono leading-none tracking-tight
- KPI number: 34px mono leading-none
- Section eyebrow: 10px uppercase tracking-[0.2em] mono
- Body: 13px regular
- Caption: 11px mono
- Tag/Pill: 10px uppercase tracking-wider mono

### Radius scale
```
--r-sm: 8px    (chips, tab buttons)
--r:    12px   (small cards, list rows)
--r-md: 16px   (cards in lists)
--r-lg: 24px   (cards)
--r-xl: 32px   (hero card)
--r-pill: 9999px (badges, dot indicators)
```

### Spacing
Standard Tailwind spacing scale. Common patterns:
- Screen edge padding: `px-5` (20px)
- Section gap: `mt-6` (24px) between, `mt-4` (16px) within
- Card padding: `p-4` (compact) or `p-5` (hero/dashboard)
- Card-row vertical: `py-3.5` (14px)

### Shadows
The design avoids drop shadows. Use borders for separation. The Wedding Hero card uses a soft accent-color radial glow instead of shadow.

---

## Interactions & Behavior

### Navigation
- **Bottom tab bar:** 5 tabs, switching is instant. Active tab gets accent color + a 2px-thick 16px-wide indicator above the icon. Icon strokeWidth becomes 2 when active (vs 1.5 default).
- **Sheet open:** Tap any wedding card to open. Sheet is `position: absolute; inset: 0` over the screen with `z-30` so it sits above the tab bar.
- **Sheet close:** Back arrow top-left. Animates from right edge (slide-in 250ms ease-out).

### Animations
- Number counters: 700ms ease-out cubic, animate from previous value to new value
- Progress rings: 800ms ease-out cubic on stroke-dashoffset
- Progress bars: 700ms ease-out on width
- StatusDot ping: 2s linear infinite, scale 1→2 + opacity 0.6→0
- Card tap: scale to 0.99 on active

### Touch targets
- Minimum 44×44px for any tappable element
- Tab bar buttons: ~70×56px (tall touch target with icon + label)
- List row CTAs: full row tappable

### Filters & State
- Spend screen filter chips: single-select, the active chip gets fg/bg inverted
- Goals tabs: 3 segments (Active/Future/Done), animated thumb via CSS transition
- Tweaks panel (You screen → Tweaks): controls theme, accent color, density, display font — all persist via local state in production

---

## State Management

### Required state per screen

**App-level:**
- `currentTab`: 'home' | 'spend' | 'goals' | 'invest' | 'you'
- `openSheet`: null | 'wedding' | 'addExpense' | 'addGoal'
- `theme`: 'dark' | 'light'
- `accent`: hex string or named variant
- `density`: 'compact' | 'regular' | 'comfy'

**Data (from API / persisted store):**
- `income[]`: { id, label, amount, cadence, start, end, note }
- `expenses[]`: { id, label, amount, end, category, icon, estimated? }
- `goals[]`: { id, label, date, target, saved, priority, breakdown[] }
- `savings`: { current, allocations[] }
- `investments[]`: { id, label, allocation, ytd, type }

See `data.js` for the canonical shape and sample values.

### Derived values (compute on read)
- `totalIncome`, `totalExpenses`, `netCashFlow`, `savingsRate`
- `incomeAt(date)`, `expensesAt(date)` — at-month aggregates respecting start/end
- `buildForecast()` — 36-month rolling projection of running savings
- `weddingCountdown()` — { days, months, date }

---

## Calculation logic

### Wedding pace
```
remaining = target - saved                      // ₱600K − ₱300K = ₱300K
months    = monthsBetween(today, weddingDate)   // 9 in May 2026
perMonth  = ceil(remaining / months)            // ₱33,334/mo
onPace    = netCashFlow >= perMonth             // true
```

### Future expense relief
For each expense with an `end` date, compute when it ends and aggregate "cash freed" by date. Show as the "Coming Free" insight on the Spend screen.

### Forecast
36-month rolling: for each month from today, sum income that hasn't started/ended, subtract expenses that haven't ended, accumulate into a running savings balance.

---

## Files

- `Expense Tracker.html` — entry HTML with theme tokens, font imports, root mount
- `data.js` — financial data model + helpers
- `components.jsx` — shared primitives (Icon, Card, KPI, Bar, Ring, Sparkline, Pill, StatusDot, Button, NumberRoll, SectionHeader)
- `mobile-screens.jsx` — screen components (HomeScreen, SpendScreen, GoalsScreen, WeddingSheet, InvestScreen, YouScreen, WeddingHero)
- `ios-frame.jsx` — device frame for prototype context (not part of production app)
- `tweaks-panel.jsx` — design-time tweak panel for prototyping (not for production)
- `design-canvas.jsx` — prototype canvas (not for production)

---

## Recommended implementation stack

If starting fresh, scaffold with:
```bash
npm create vite@latest expense-tracker -- --template react-ts
cd expense-tracker
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
npm install date-fns lucide-react zustand
```

Why these:
- **Vite + React + TS** — modern, fast, type-safe
- **Tailwind** — utility classes match the prototype exactly
- **date-fns** — date math (countdown, monthsBetween)
- **lucide-react** — drop-in for the icon set used here (similar monoline 1.5px style)
- **zustand** — minimal state store for income/expenses/goals

Then configure `tailwind.config.js` with the design tokens (see `src/theme.css` skeleton in this bundle if included).

---

## What to build first

Suggested order:

1. **Token foundation** — write all CSS vars into `:root`, set up Tailwind theme extension to reference them
2. **Data layer** — port `data.js` to TS types + a Zustand store
3. **Primitives** — `Icon`, `NumberRoll`, `Ring`, `Bar`, `Sparkline`, `Pill`, `StatusDot`, `Card`
4. **Home screen** (highest value — gets the wedding hero working)
5. **Wedding sheet** (this is the emotional anchor of the whole product)
6. **Goals screen** — reuses much of Home
7. **Spend screen** — list patterns
8. **Invest, You** — least critical

---

## Open questions for the designer

- Adding transactions: modal sheet UX not designed yet — assume bottom sheet with form
- Recurrence rules: current data treats everything as monthly. Need richer schedules (weekly, annual, one-off)?
- Multi-currency: PHP only right now. If needed, currency formatting should be locale-aware
- Authentication: not in scope of this design
- Sync / backup: not in scope
- Notification triggers: when does the app push? "On pace warning", "expense ending soon", "wedding date approaching"?

---

## Brand & assets

No third-party logos or branded assets used. All icons are inline SVG (originals). Fonts are Google Fonts (free, open license).
