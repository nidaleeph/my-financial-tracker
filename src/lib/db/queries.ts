import 'server-only';
import { eq, desc, and, inArray } from 'drizzle-orm';
import { db } from './index';
import {
  users,
  incomeSources,
  incomeSplits,
  expenses,
  expenseSplits,
  goals,
  goalBreakdown,
  goalContributions,
  investments,
  liquidAccounts,
} from './schema';
import {
  toProfile,
  toIncome,
  toExpense,
  toGoal,
  toBreakdown,
  toInvestment,
  toLiquid,
  toSplit,
} from '../adapters';
import type { BankSplit } from '../types';

// Group splits by parent id for assembly.
function groupBy<T extends { [k: string]: unknown }>(rows: T[], key: string) {
  const out: Record<string, T[]> = {};
  for (const r of rows) {
    const k = String(r[key]);
    (out[k] ??= []).push(r);
  }
  return out;
}

export async function getProfile(userId: string) {
  const rows = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  return rows[0] ? toProfile(rows[0]) : null;
}

export async function listIncome(userId: string) {
  const parents = await db
    .select()
    .from(incomeSources)
    .where(eq(incomeSources.userId, userId))
    .orderBy(desc(incomeSources.amount));
  if (parents.length === 0) return [];
  const splitRows = await db
    .select()
    .from(incomeSplits)
    .where(inArray(incomeSplits.incomeId, parents.map((p) => p.id)));
  const grouped = groupBy(splitRows, 'incomeId');
  return parents.map((p) =>
    toIncome(p, (grouped[p.id] ?? []).map(toSplit)),
  );
}

export async function listExpenses(userId: string) {
  const parents = await db
    .select()
    .from(expenses)
    .where(eq(expenses.userId, userId))
    .orderBy(desc(expenses.amount));
  if (parents.length === 0) return [];
  const splitRows = await db
    .select()
    .from(expenseSplits)
    .where(inArray(expenseSplits.expenseId, parents.map((p) => p.id)));
  const grouped = groupBy(splitRows, 'expenseId');
  return parents.map((p) =>
    toExpense(p, (grouped[p.id] ?? []).map(toSplit)),
  );
}

export async function listGoals(userId: string) {
  const parents = await db
    .select()
    .from(goals)
    .where(eq(goals.userId, userId))
    .orderBy(goals.targetDate);
  if (parents.length === 0) return [];
  const contribRows = await db
    .select()
    .from(goalContributions)
    .where(inArray(goalContributions.goalId, parents.map((p) => p.id)));
  const grouped = groupBy(contribRows, 'goalId');
  return parents.map((p) =>
    toGoal(p, (grouped[p.id] ?? []).map(toSplit)),
  );
}

export async function getGoal(userId: string, goalId: string) {
  const rows = await db
    .select()
    .from(goals)
    .where(and(eq(goals.userId, userId), eq(goals.id, goalId)))
    .limit(1);
  if (!rows[0]) return null;
  const contribs = await db
    .select()
    .from(goalContributions)
    .where(eq(goalContributions.goalId, goalId));
  return toGoal(rows[0], contribs.map(toSplit));
}

export async function getIncome(userId: string, incomeId: string) {
  const rows = await db
    .select()
    .from(incomeSources)
    .where(and(eq(incomeSources.userId, userId), eq(incomeSources.id, incomeId)))
    .limit(1);
  if (!rows[0]) return null;
  const splits = await db
    .select()
    .from(incomeSplits)
    .where(eq(incomeSplits.incomeId, incomeId));
  return toIncome(rows[0], splits.map(toSplit));
}

export async function getExpense(userId: string, expenseId: string) {
  const rows = await db
    .select()
    .from(expenses)
    .where(and(eq(expenses.userId, userId), eq(expenses.id, expenseId)))
    .limit(1);
  if (!rows[0]) return null;
  const splits = await db
    .select()
    .from(expenseSplits)
    .where(eq(expenseSplits.expenseId, expenseId));
  return toExpense(rows[0], splits.map(toSplit));
}

export async function listGoalBreakdown(goalId: string) {
  const rows = await db
    .select()
    .from(goalBreakdown)
    .where(eq(goalBreakdown.goalId, goalId))
    .orderBy(goalBreakdown.sortOrder);
  return rows.map(toBreakdown);
}

export async function listInvestments(userId: string) {
  const rows = await db
    .select()
    .from(investments)
    .where(eq(investments.userId, userId))
    .orderBy(desc(investments.currentValue));
  return rows.map(toInvestment);
}

export async function listLiquid(userId: string) {
  const rows = await db
    .select()
    .from(liquidAccounts)
    .where(eq(liquidAccounts.userId, userId))
    .orderBy(desc(liquidAccounts.amount));
  return rows.map(toLiquid);
}

// Used by API handlers to replace splits atomically.
export async function ownsLiquid(userId: string, ids: string[]) {
  if (ids.length === 0) return true;
  const found = await db
    .select({ id: liquidAccounts.id })
    .from(liquidAccounts)
    .where(and(eq(liquidAccounts.userId, userId), inArray(liquidAccounts.id, ids)));
  return found.length === ids.length;
}

export type SplitInput = { liquidId: string; amount: number };

export function normalizeSplits(splits: unknown): SplitInput[] {
  if (!Array.isArray(splits)) return [];
  return splits
    .map((s) => ({
      liquidId: String((s as { liquidId?: string })?.liquidId ?? ''),
      amount: Number((s as { amount?: number })?.amount ?? 0),
    }))
    .filter((s) => s.liquidId && Number.isFinite(s.amount) && s.amount > 0);
}

// Re-export for API routes
export { incomeSplits, expenseSplits, goalContributions } from './schema';
export type { BankSplit };
