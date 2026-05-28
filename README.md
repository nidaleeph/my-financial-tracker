# Expense Tracker — Mission Control

A mobile-first personal finance & goals tracker. Built on Next.js, Postgres, Drizzle, and NextAuth.

## Stack

- **Next.js 14** (App Router, server components, server actions, route handlers)
- **TypeScript** strict mode
- **Tailwind CSS** with design tokens via CSS variables (light/dark + accent variants)
- **Postgres** via `pg` (works for local Postgres and managed providers like Neon / Supabase)
- **Drizzle ORM** + `drizzle-kit` for schema & migrations
- **NextAuth (Auth.js v5)** credentials provider, JWT sessions

## Quick start

```bash
# 1. Install
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit .env.local:
#   DATABASE_URL=postgresql://user:pass@host:5432/dbname
#   AUTH_SECRET=$(openssl rand -base64 32)

# 3. Push schema to your database
npm run db:push

# 4. (Optional) Seed the design's sample data + default user
npm run db:seed
#   → creates nidaleeph@gmail.com / changeme with the full sample portfolio

# 5. Run
npm run dev
```

Open <http://localhost:3000>. Sign in with the seeded account or `/sign-up` for a fresh one.

### Database options

`DATABASE_URL` works for both:

- **Local Postgres** — `postgresql://postgres:postgres@localhost:5432/expense_tracker`
- **Neon / Supabase** — append `?sslmode=require`; SSL is enabled automatically.

## Project structure

```
src/
├── app/
│   ├── layout.tsx              # Root layout (fonts, globals.css)
│   ├── globals.css             # Design tokens + Tailwind base
│   ├── (app)/                  # Auth-gated route group
│   │   ├── layout.tsx          # AppShell wrapper
│   │   ├── AppShell.tsx        # Sidebar (desktop) + bottom nav (mobile) + modal state
│   │   ├── SideNav.tsx
│   │   ├── shell-context.tsx   # Cross-screen modal triggers
│   │   ├── forms.tsx           # Modal/Field/SubmitButton + useMutation hook
│   │   ├── forms/              # CRUD modals
│   │   │   ├── ExpenseForm.tsx
│   │   │   ├── GoalForm.tsx
│   │   │   ├── AllocateForm.tsx
│   │   │   ├── InvestmentForm.tsx
│   │   │   ├── TweaksPanel.tsx
│   │   │   └── WeddingSheetContainer.tsx
│   │   ├── page.tsx            # Home (server-rendered)
│   │   ├── spend/page.tsx
│   │   ├── goals/page.tsx
│   │   ├── invest/page.tsx
│   │   └── you/page.tsx
│   ├── sign-in/                # Auth pages
│   ├── sign-up/
│   └── api/                    # REST endpoints (see below)
├── components/                 # Reusable primitives
├── screens/                    # Screen components (consume data via props)
├── lib/
│   ├── db/
│   │   ├── schema.ts           # Drizzle table definitions
│   │   ├── index.ts            # Pool + drizzle client (singleton)
│   │   ├── queries.ts          # User-scoped reads
│   │   └── seed.ts             # Seed script (`npm run db:seed`)
│   ├── adapters.ts             # DB row → domain type
│   ├── auth-utils.ts           # requireUserId() guard
│   ├── derived.ts              # Pure financial calcs
│   ├── format.ts               # Currency formatting
│   └── types.ts                # Domain types
├── auth.ts                     # NextAuth config (credentials + JWT)
└── middleware.ts               # Auth gate for app routes
```

## API endpoints

All endpoints are JSON. All are user-scoped via the NextAuth session cookie.
`401 Unauthorized` if no session.

| Method | Path                                          | Description                       |
| ------ | --------------------------------------------- | --------------------------------- |
| GET    | `/api/profile`                                | Current user profile              |
| PATCH  | `/api/profile`                                | Update name, currency, etc.       |
| GET    | `/api/income`                                 | List income sources               |
| POST   | `/api/income`                                 | Create income source              |
| GET    | `/api/income/{id}`                            | Get one                           |
| PATCH  | `/api/income/{id}`                            | Update                            |
| DELETE | `/api/income/{id}`                            | Delete                            |
| GET    | `/api/expenses`                               | List expenses                     |
| POST   | `/api/expenses`                               | Create expense                    |
| GET    | `/api/expenses/{id}`                          | Get one                           |
| PATCH  | `/api/expenses/{id}`                          | Update                            |
| DELETE | `/api/expenses/{id}`                          | Delete                            |
| GET    | `/api/goals`                                  | List goals                        |
| POST   | `/api/goals`                                  | Create goal                       |
| GET    | `/api/goals/{id}?breakdown=1`                 | Get goal (+ breakdown if param)   |
| PATCH  | `/api/goals/{id}`                             | Update goal                       |
| DELETE | `/api/goals/{id}`                             | Delete (cascades to breakdown)    |
| POST   | `/api/goals/{id}/allocate`                    | `{ amount }` → bumps savedAmount  |
| GET    | `/api/goals/{id}/breakdown`                   | List breakdown items              |
| POST   | `/api/goals/{id}/breakdown`                   | Add breakdown item                |
| PATCH  | `/api/goals/{id}/breakdown/{bid}`             | Update item                       |
| DELETE | `/api/goals/{id}/breakdown/{bid}`             | Delete item                       |
| GET    | `/api/investments`                            | List holdings                     |
| POST   | `/api/investments`                            | Create holding                    |
| GET    | `/api/investments/{id}`                       | Get one                           |
| PATCH  | `/api/investments/{id}`                       | Update                            |
| DELETE | `/api/investments/{id}`                       | Delete                            |
| GET    | `/api/liquid`                                 | List liquid cash accounts         |
| POST   | `/api/liquid`                                 | Create bank/wallet/cash account   |
| GET    | `/api/liquid/{id}`                            | Get one                           |
| PATCH  | `/api/liquid/{id}`                            | Update                            |
| DELETE | `/api/liquid/{id}`                            | Delete                            |
| —      | `/api/auth/*`                                 | NextAuth (sign in/out, callbacks) |

## Money model

The app tracks three **mutually exclusive** buckets. Net worth is just their sum:

```
NET WORTH = LIQUID + INVESTMENTS + GOALS
```

| Bucket          | What it is                                    | Schema field              |
| --------------- | --------------------------------------------- | ------------------------- |
| **Liquid**      | Money you can pull anytime (bank/wallet/cash) | `liquid_accounts.amount`  |
| **Investments** | Portfolio value (MP2, ETFs, stocks, crypto…)  | `investments.current_value` |
| **Goals**       | Money committed to a goal (wedding, etc.)     | `goals.saved_amount`      |

**Allocating money moves it between buckets — net worth doesn't change.**
`POST /api/goals/{id}/allocate` is **transactional**: it deducts from a source liquid account and bumps the goal's saved amount in a single DB transaction, rejecting if the source has insufficient funds.

```jsonc
// POST /api/goals/wedding/allocate
{ "amount": 10000, "fromLiquidId": "la-bpi" }
// → { goal, liquid }  (both updated)
```

## Forecast

A pure helper in [src/lib/derived.ts](src/lib/derived.ts):

```ts
buildForecast(income, expenses, startingNetWorth, months = 12, from = new Date())
  → ForecastRow[]   // { date, monthLabel, income, expenses, net, balance }
```

Projects **net worth** forward, starting from **next month** (current month is already settled — income lands on the last day, so the snapshot is "what you have now"). Each row shows end-of-month net worth growing by netCashFlow. Surfaces on Home as a sparkline + 12-row table; expandable to 36 months.

## Responsive layout

- **Mobile (< lg / 1024px):** single-column screens with a fixed bottom tab bar.
- **Desktop (≥ lg):** left sidebar with the same tabs; content area centered with `max-w-3xl`. Cards and grids expand to two columns where the design suggests (`grid-cols-2 lg:grid-cols-2`).

## Tweaks

Theme (dark/light), accent (lime/cyan/magenta/amber), and density (compact/regular/comfy) are persisted to `localStorage` and applied to `:root` via `data-*` attributes — no DB write needed.

## Design reference

The original design bundle is preserved under [project/](project/) for visual comparison. See [project/design_handoff_expense_tracker/README.md](project/design_handoff_expense_tracker/README.md) for tokens, type scale, and the per-screen layout spec.
