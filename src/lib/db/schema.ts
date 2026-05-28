import {
  pgTable,
  text,
  numeric,
  date,
  boolean,
  timestamp,
  integer,
} from 'drizzle-orm/pg-core';

// ─── Auth: users ─────────────────────────────────────────────────────────────
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  name: text('name').notNull(),
  passwordHash: text('password_hash').notNull(),
  currencyCode: text('currency_code').notNull().default('PHP'),
  currencySymbol: text('currency_symbol').notNull().default('₱'),
  // Per-event settlement: the most recent date whose events have already been
  // applied to live balances. The next settlement run will apply every income/
  // expense/contribution event with date > lastSettledDate AND date <= today.
  lastSettledDate: date('last_settled_date'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// ─── Domain tables ───────────────────────────────────────────────────────────
export const incomeSources = pgTable('income_sources', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
  cadence: text('cadence').notNull().default('monthly'), // monthly | annual | one-off
  // Day of month this income hits (1-31). Default 31 = last day of month.
  // Clamped to actual last day for shorter months (e.g. Feb 28).
  dayOfMonth: integer('day_of_month').notNull().default(31),
  category: text('category').notNull().default('other'),
  startDate: date('start_date'),
  endDate: date('end_date'),
  note: text('note'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const expenses = pgTable('expenses', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
  cadence: text('cadence').notNull().default('monthly'), // monthly | annual | one-off
  // Day of month this expense is debited (1-31). For monthly cadence: every month
  // on this day. For annual: the day-of-month combined with startDate's month.
  // For one-off: ignored (the full startDate is used). Default 31 = last day.
  dayOfMonth: integer('day_of_month').notNull().default(31),
  startDate: date('start_date'),
  endDate: date('end_date'),
  category: text('category').notNull().default('other'),
  icon: text('icon').notNull().default('dot'),
  estimated: boolean('estimated').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const goals = pgTable('goals', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  // kind: drives net worth math.
  //   spending  → savedAmount is money already spent (NOT in net worth, like wedding)
  //   saving    → savedAmount is money set aside in your accounts (IS in net worth)
  //   investment → savedAmount is money earmarked for investing (IS in net worth)
  kind: text('kind').notNull().default('saving'),
  targetDate: date('target_date').notNull(),
  targetAmount: numeric('target_amount', { precision: 14, scale: 2 }).notNull(),
  savedAmount: numeric('saved_amount', { precision: 14, scale: 2 }).notNull().default('0'),
  priority: text('priority').notNull().default('medium'), // primary | high | medium | future
  icon: text('icon').notNull().default('target'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const goalBreakdown = pgTable('goal_breakdown', {
  id: text('id').primaryKey(),
  goalId: text('goal_id')
    .notNull()
    .references(() => goals.id, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
  status: text('status').notNull().default('planned'), // planned | reserved | paid
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// Liquid cash — bank balances, e-wallets, cash on hand. "Money I can pull anytime."
export const liquidAccounts = pgTable('liquid_accounts', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
  type: text('type').notNull().default('bank'), // bank | cash | wallet
  icon: text('icon').notNull().default('wallet'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const investments = pgTable('investments', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  label: text('label').notNull(),
  // currentValue: actual portfolio value today (in PHP). Counts toward net worth.
  currentValue: numeric('current_value', { precision: 14, scale: 2 }).notNull().default('0'),
  // allocation: monthly contribution moving FROM liquid INTO this investment.
  allocation: numeric('allocation', { precision: 14, scale: 2 }).notNull(),
  ytd: numeric('ytd', { precision: 6, scale: 2 }).notNull().default('0'),
  type: text('type').notNull().default('equity'), // fixed | equity | speculative
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

// ─── Per-bank routing ────────────────────────────────────────────────────────
// Income splits: how a single income source distributes across banks
// when the paycheck lands. Sum of these = income's effective total.
export const incomeSplits = pgTable('income_splits', {
  id: text('id').primaryKey(),
  incomeId: text('income_id')
    .notNull()
    .references(() => incomeSources.id, { onDelete: 'cascade' }),
  liquidId: text('liquid_id')
    .notNull()
    .references(() => liquidAccounts.id, { onDelete: 'cascade' }),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
});

// Expense splits: which banks pay each expense, and by how much.
export const expenseSplits = pgTable('expense_splits', {
  id: text('id').primaryKey(),
  expenseId: text('expense_id')
    .notNull()
    .references(() => expenses.id, { onDelete: 'cascade' }),
  liquidId: text('liquid_id')
    .notNull()
    .references(() => liquidAccounts.id, { onDelete: 'cascade' }),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
});

// Goal monthly contributions: recurring monthly auto-allocation plan.
// "Wedding gets ₱25K from BDO + ₱15K from BPI + ₱10K from GCash each month."
// Used by the forecast to project goals.savedAmount growth.
export const goalContributions = pgTable('goal_contributions', {
  id: text('id').primaryKey(),
  goalId: text('goal_id')
    .notNull()
    .references(() => goals.id, { onDelete: 'cascade' }),
  liquidId: text('liquid_id')
    .notNull()
    .references(() => liquidAccounts.id, { onDelete: 'cascade' }),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
});

// ─── Settlement audit log ────────────────────────────────────────────────────
// Each row = one month-end that was processed (income hit, expenses paid,
// contributions moved). Idempotent: only one row per (user, month).
export const settlements = pgTable('settlements', {
  id: text('id').primaryKey(),
  userId: text('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  month: text('month').notNull(), // YYYY-MM
  settledAt: timestamp('settled_at', { withTimezone: true }).notNull().defaultNow(),
});

// Per-line history of what each settlement actually moved (historical snapshot).
// Lets you audit "what hit my BPI account on May 31".
export const settlementEntries = pgTable('settlement_entries', {
  id: text('id').primaryKey(),
  settlementId: text('settlement_id')
    .notNull()
    .references(() => settlements.id, { onDelete: 'cascade' }),
  kind: text('kind').notNull(), // 'income' | 'expense' | 'contribution'
  label: text('label').notNull(),
  liquidId: text('liquid_id'),
  goalId: text('goal_id'),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
});
