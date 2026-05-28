import 'server-only';
import { and, eq, sql } from 'drizzle-orm';
import { parseISO } from 'date-fns';
import { db } from './db';
import {
  users,
  liquidAccounts,
  goals,
  settlements,
  settlementEntries,
} from './db/schema';
import {
  listIncome,
  listExpenses,
  listGoals,
  listLiquid,
} from './db/queries';
import { effectiveAmount } from './types';
import type { Expense, Goal, IncomeSource } from './types';

// ─── Date helpers ────────────────────────────────────────────────────────────
function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function ym(d: Date): string {
  return ymd(d).slice(0, 7);
}
function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
function endOfPriorMonth(today: Date): Date {
  return new Date(today.getFullYear(), today.getMonth(), 0); // day 0 = last day of prior
}
function daysInMonth(year: number, month0: number): number {
  return new Date(year, month0 + 1, 0).getDate();
}
function dayInMonth(year: number, month0: number, day: number): Date {
  return new Date(year, month0, Math.min(day, daysInMonth(year, month0)));
}

// ─── Occurrence generation ──────────────────────────────────────────────────
// Yield every date this item fires, within (after, ..., until].
function* incomeOccurrences(inc: IncomeSource, after: Date, until: Date): Generator<Date> {
  const startD = inc.startDate ? parseISO(inc.startDate) : null;
  const endD = inc.endDate ? parseISO(inc.endDate) : null;
  if (inc.cadence === 'monthly') {
    // Iterate month-by-month from after's month through until's month.
    const cursor = new Date(after.getFullYear(), after.getMonth(), 1);
    const stop = new Date(until.getFullYear(), until.getMonth(), 1);
    while (cursor <= stop) {
      const d = dayInMonth(cursor.getFullYear(), cursor.getMonth(), inc.dayOfMonth);
      if (d > after && d <= until && (!startD || d >= startD) && (!endD || d <= endD)) {
        yield d;
      }
      cursor.setMonth(cursor.getMonth() + 1);
    }
  } else if (inc.cadence === 'annual' && startD) {
    const cursor = new Date(after.getFullYear(), startD.getMonth(), 1);
    while (cursor <= until) {
      const d = dayInMonth(cursor.getFullYear(), startD.getMonth(), inc.dayOfMonth);
      if (d > after && d <= until && d >= startD && (!endD || d <= endD)) yield d;
      cursor.setFullYear(cursor.getFullYear() + 1);
    }
  } else if (inc.cadence === 'one-off' && startD) {
    if (startD > after && startD <= until) yield startD;
  }
}

function* expenseOccurrences(ex: Expense, after: Date, until: Date): Generator<Date> {
  const startD = ex.startDate ? parseISO(ex.startDate) : null;
  const endD = ex.endDate ? parseISO(ex.endDate) : null;
  if (ex.cadence === 'monthly') {
    const cursor = new Date(after.getFullYear(), after.getMonth(), 1);
    const stop = new Date(until.getFullYear(), until.getMonth(), 1);
    while (cursor <= stop) {
      const d = dayInMonth(cursor.getFullYear(), cursor.getMonth(), ex.dayOfMonth);
      if (d > after && d <= until && (!startD || d >= startD) && (!endD || d <= endD)) {
        yield d;
      }
      cursor.setMonth(cursor.getMonth() + 1);
    }
  } else if (ex.cadence === 'annual' && startD) {
    const cursor = new Date(after.getFullYear(), startD.getMonth(), 1);
    while (cursor <= until) {
      const d = dayInMonth(cursor.getFullYear(), startD.getMonth(), ex.dayOfMonth);
      if (d > after && d <= until && d >= startD && (!endD || d <= endD)) yield d;
      cursor.setFullYear(cursor.getFullYear() + 1);
    }
  } else if (ex.cadence === 'one-off' && startD) {
    if (startD > after && startD <= until) yield startD;
  }
}

// Goal contributions fire monthly on day 31 (clamped to last day of month).
// Could be configurable per goal in the future.
function* contributionOccurrences(g: Goal, after: Date, until: Date): Generator<Date> {
  if (g.contributions.length === 0) return;
  const cursor = new Date(after.getFullYear(), after.getMonth(), 1);
  const stop = new Date(until.getFullYear(), until.getMonth(), 1);
  while (cursor <= stop) {
    const d = dayInMonth(cursor.getFullYear(), cursor.getMonth(), 31);
    if (d > after && d <= until) yield d;
    cursor.setMonth(cursor.getMonth() + 1);
  }
}

// ─── Settlement runner ───────────────────────────────────────────────────────
export interface SettlementSummary {
  date: string;
  income: number;
  expenses: number;
  contributions: number;
}

interface Event {
  date: Date;
  kind: 'income' | 'expense' | 'contribution';
  parentId: string;
  label: string;
  amount: number; // total for this event (sum of splits for income/expense; sum of contribs for goal)
  splits: { liquidId: string; amount: number }[];
  goalId?: string;
}

// Apply every income/expense/contribution event whose date falls in
// (lastSettledDate, today]. Idempotent — safe to call on every page load.
export async function runDueSettlements(
  userId: string,
  now: Date = new Date(),
): Promise<SettlementSummary[]> {
  const user = (await db.select().from(users).where(eq(users.id, userId)).limit(1))[0];
  if (!user) return [];

  const today = startOfDay(now);
  const lastSettled = user.lastSettledDate
    ? parseISO(user.lastSettledDate)
    : endOfPriorMonth(today); // default = end of previous month (no backfill)

  if (lastSettled >= today) return [];

  const [incomeList, expenseList, goalList, liquidList] = await Promise.all([
    listIncome(userId),
    listExpenses(userId),
    listGoals(userId),
    listLiquid(userId),
  ]);
  const defaultBank = liquidList[0]?.id ?? null;

  // Collect every event in (lastSettled, today]
  const events: Event[] = [];

  for (const inc of incomeList) {
    for (const date of incomeOccurrences(inc, lastSettled, today)) {
      const amt = effectiveAmount(inc);
      const splits = inc.splits.length > 0
        ? inc.splits.map((s) => ({ liquidId: s.liquidId, amount: s.amount }))
        : defaultBank
          ? [{ liquidId: defaultBank, amount: amt }]
          : [];
      events.push({ date, kind: 'income', parentId: inc.id, label: inc.label, amount: amt, splits });
    }
  }
  for (const ex of expenseList) {
    for (const date of expenseOccurrences(ex, lastSettled, today)) {
      const amt = effectiveAmount(ex);
      const splits = ex.splits.length > 0
        ? ex.splits.map((s) => ({ liquidId: s.liquidId, amount: s.amount }))
        : defaultBank
          ? [{ liquidId: defaultBank, amount: amt }]
          : [];
      events.push({ date, kind: 'expense', parentId: ex.id, label: ex.label, amount: amt, splits });
    }
  }
  for (const g of goalList) {
    for (const date of contributionOccurrences(g, lastSettled, today)) {
      const amt = g.contributions.reduce((s, c) => s + c.amount, 0);
      events.push({
        date,
        kind: 'contribution',
        parentId: g.id,
        goalId: g.id,
        label: g.label,
        amount: amt,
        splits: g.contributions.map((c) => ({ liquidId: c.liquidId, amount: c.amount })),
      });
    }
  }

  // Sort chronologically so audit log is in real time order.
  events.sort((a, b) => +a.date - +b.date);

  if (events.length === 0) {
    // No events but we still advance the watermark so we don't recheck the
    // same window repeatedly on every request.
    await db.update(users).set({ lastSettledDate: ymd(today) }).where(eq(users.id, userId));
    return [];
  }

  // Aggregate per (kind+date) summary for return value.
  const summaryByDate: Record<string, SettlementSummary> = {};
  // Total deltas applied per bank and per goal.
  const bankDelta: Record<string, number> = {};
  const goalDelta: Record<string, number> = {};
  // Track running goal balances + targets so we can cap contributions when full.
  const goalRunning: Record<string, number> = {};
  const goalTargets: Record<string, number> = {};
  for (const g of goalList) {
    goalRunning[g.id] = g.savedAmount;
    goalTargets[g.id] = g.targetAmount;
  }

  // Process events in chronological order (already sorted above) so each
  // contribution sees the goal's current saved amount and skips/scales correctly.
  for (let i = 0; i < events.length; i++) {
    const e = events[i];
    const dateKey = ymd(e.date);
    const s = (summaryByDate[dateKey] ??= {
      date: dateKey,
      income: 0,
      expenses: 0,
      contributions: 0,
    });
    if (e.kind === 'income') {
      s.income += e.amount;
      for (const sp of e.splits) bankDelta[sp.liquidId] = (bankDelta[sp.liquidId] ?? 0) + sp.amount;
    } else if (e.kind === 'expense') {
      s.expenses += e.amount;
      for (const sp of e.splits) bankDelta[sp.liquidId] = (bankDelta[sp.liquidId] ?? 0) - sp.amount;
    } else {
      const gid = e.goalId!;
      const remaining = (goalTargets[gid] ?? 0) - (goalRunning[gid] ?? 0);
      if (remaining <= 0) {
        // Goal is already full — drop the event so it doesn't go into the audit log.
        events[i] = { ...e, amount: 0, splits: [] };
        continue;
      }
      const factor = e.amount > remaining ? remaining / e.amount : 1;
      const scaledAmount = e.amount * factor;
      const scaledSplits = e.splits.map((sp) => ({
        liquidId: sp.liquidId,
        amount: sp.amount * factor,
      }));
      // Replace the event with the scaled version so the audit log records reality.
      events[i] = { ...e, amount: scaledAmount, splits: scaledSplits };
      s.contributions += scaledAmount;
      for (const sp of scaledSplits) {
        bankDelta[sp.liquidId] = (bankDelta[sp.liquidId] ?? 0) - sp.amount;
      }
      goalDelta[gid] = (goalDelta[gid] ?? 0) + scaledAmount;
      goalRunning[gid] = (goalRunning[gid] ?? 0) + scaledAmount;
    }
  }

  // Drop now-empty contribution events so they don't pollute the audit log.
  const liveEvents = events.filter((e) => e.amount > 0 && e.splits.length > 0);

  await db.transaction(async (tx) => {
    // Insert / get a settlement record per affected calendar month for audit grouping.
    const settlementIdByMonth: Record<string, string> = {};
    for (const e of liveEvents) {
      const month = ym(e.date);
      if (!settlementIdByMonth[month]) {
        const id = crypto.randomUUID();
        settlementIdByMonth[month] = id;
        await tx.insert(settlements).values({ id, userId, month });
      }
    }

    // Insert detailed entries.
    if (liveEvents.length > 0) {
      await tx.insert(settlementEntries).values(
        liveEvents.flatMap((e) =>
          e.splits.map((sp) => ({
            id: crypto.randomUUID(),
            settlementId: settlementIdByMonth[ym(e.date)]!,
            kind: e.kind,
            label: e.label,
            liquidId: sp.liquidId,
            goalId: e.goalId ?? null,
            amount: String(sp.amount),
          })),
        ),
      );
    }

    for (const [bankId, delta] of Object.entries(bankDelta)) {
      if (delta === 0) continue;
      await tx
        .update(liquidAccounts)
        .set({ amount: sql`${liquidAccounts.amount} + ${String(delta)}` })
        .where(and(eq(liquidAccounts.userId, userId), eq(liquidAccounts.id, bankId)));
    }
    for (const [goalId, delta] of Object.entries(goalDelta)) {
      if (delta === 0) continue;
      await tx
        .update(goals)
        .set({ savedAmount: sql`${goals.savedAmount} + ${String(delta)}` })
        .where(and(eq(goals.userId, userId), eq(goals.id, goalId)));
    }

    await tx.update(users).set({ lastSettledDate: ymd(today) }).where(eq(users.id, userId));
  });

  return Object.values(summaryByDate);
}

export { ymd, ym, dayInMonth };
